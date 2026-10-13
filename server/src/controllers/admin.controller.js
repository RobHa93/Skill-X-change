const { getDb } = require('../config/firebase');
const { isAdminUser } = require('../utils/roles');
const { deleteListingImageFiles } = require('./image.controller');

// ─── Users ───────────────────────────────────────────────────────────────────

async function getAllUsers(req, res, next) {
  try {
    const db = getDb();
    const { page = 1, limit = 50, search } = req.query;
    const snapshot = await db.collection('users').get();

    let users = snapshot.docs
      .map(d => { const { passwordHash, ...user } = d.data(); return user; })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    if (search) {
      const q = search.toLowerCase();
      users = users.filter(u => [u.email, u.displayName, u.businessName]
        .some(field => typeof field === 'string' && field.toLowerCase().includes(q)));
    }

    const pageNum = page;
    const pageSize = limit;
    const total = users.length;
    const paginated = users.slice((pageNum - 1) * pageSize, pageNum * pageSize);

    return res.json({ users: paginated, total, page: pageNum, limit: pageSize });
  } catch (err) {
    next(err);
  }
}

// Lädt den Zielbenutzer und prüft, ob der Admin ihn ändern darf.
// Admin-Konten (inkl. des eigenen) werden hier nicht geändert – Rollen werden nur direkt in der DB vergeben.
async function loadEditableUser(req, res) {
  const ref = getDb().collection('users').doc(req.params.id);
  const doc = await ref.get();
  if (!doc.exists) {
    res.status(404).json({ error: 'Benutzer nicht gefunden.' });
    return null;
  }
  const target = doc.data();
  if (target.id === req.user.userId || isAdminUser(target)) {
    res.status(400).json({ error: 'Admin-Konten können hier nicht geändert werden.' });
    return null;
  }
  return ref;
}

// Sperre/Entsperrung eines Benutzers auf seine Inserate übertragen:
// Beim Sperren werden aktive Inserate mit suspendedBy 'owner_blocked' gesperrt, beim Entsperren
// nur genau diese wieder aktiviert – von der Moderation separat gesperrte bleiben gesperrt.
async function syncListingsWithBlock(userId, isBlocked) {
  const db = getDb();
  const snapshot = await db.collection('listings').where('ownerId', '==', userId).get();
  const now = new Date().toISOString();
  const batch = db.batch();
  let changes = 0;
  for (const doc of snapshot.docs) {
    const listing = doc.data();
    if (isBlocked && listing.status === 'active') {
      batch.update(doc.ref, { status: 'suspended', suspendedBy: 'owner_blocked', updatedAt: now });
      changes += 1;
    } else if (!isBlocked && listing.status === 'suspended' && listing.suspendedBy === 'owner_blocked') {
      batch.update(doc.ref, { status: 'active', suspendedBy: null, updatedAt: now });
      changes += 1;
    }
  }
  if (changes > 0) await batch.commit();
}

async function updateUser(req, res, next) {
  try {
    const ref = await loadEditableUser(req, res);
    if (!ref) return;

    const allowedFields = ['isBlocked', 'userType', 'isBusinessVerified'];
    const updates = {};
    for (const f of allowedFields) {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    }
    updates.updatedAt = new Date().toISOString();

    await ref.update(updates);
    if (updates.isBlocked !== undefined) await syncListingsWithBlock(req.params.id, updates.isBlocked);
    return res.json({ message: 'Benutzer aktualisiert.' });
  } catch (err) {
    next(err);
  }
}

async function blockUser(req, res, next) {
  try {
    const ref = await loadEditableUser(req, res);
    if (!ref) return;

    await ref.update({
      isBlocked: true,
      updatedAt: new Date().toISOString(),
    });
    await syncListingsWithBlock(req.params.id, true);
    return res.json({ message: 'Benutzer gesperrt.' });
  } catch (err) {
    next(err);
  }
}

// ─── Listings ────────────────────────────────────────────────────────────────

async function getAllListings(req, res, next) {
  try {
    const db = getDb();
    const { page = 1, limit = 50, status, search } = req.query;
    const snapshot = await db.collection('listings').get();
    let listings = snapshot.docs.map(d => d.data());
    if (status) listings = listings.filter(l => l.status === status);
    if (search) {
      const q = search.toLowerCase();
      listings = listings.filter(l => typeof l.title === 'string' && l.title.toLowerCase().includes(q));
    }
    listings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const pageNum = page;
    const pageSize = limit;
    const total = listings.length;
    const paginated = listings.slice((pageNum - 1) * pageSize, pageNum * pageSize);

    return res.json({ listings: paginated, total, page: pageNum, limit: pageSize });
  } catch (err) {
    next(err);
  }
}

async function loadListingRef(req, res) {
  const ref = getDb().collection('listings').doc(req.params.id);
  const doc = await ref.get();
  if (!doc.exists) {
    res.status(404).json({ error: 'Inserat nicht gefunden.' });
    return null;
  }
  return ref;
}

// Admin darf nur Moderations- und Promotion-Felder ändern, nie Inhalt oder Besitzer.
async function updateListing(req, res, next) {
  try {
    const ref = await loadListingRef(req, res);
    if (!ref) return;

    const allowedFields = ['status', 'isPromoted', 'promotedUntil', 'promotionType', 'promotionPrice'];
    const updates = {};
    for (const f of allowedFields) {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    }
    // Gelöschte Inserate: Bilddateien entfernen (Datenminimierung)
    if (updates.status === 'deleted') {
      await deleteListingImageFiles(req.params.id);
      updates.images = [];
    }
    // Moderations-Sperre markieren, damit Entsperren eines Benutzers sie nicht aufhebt
    if (updates.status === 'suspended') updates.suspendedBy = 'admin';
    else if (updates.status !== undefined) updates.suspendedBy = null;
    updates.updatedAt = new Date().toISOString();

    await ref.update(updates);
    return res.json({ message: 'Inserat aktualisiert.' });
  } catch (err) {
    next(err);
  }
}

async function promoteListing(req, res, next) {
  try {
    const ref = await loadListingRef(req, res);
    if (!ref) return;

    const { promotedUntil, promotionType = 'manual', promotionPrice = 0 } = req.body;

    await ref.update({
      isPromoted: true,
      promotedUntil: promotedUntil || null,
      promotionType,
      promotionPrice,
      updatedAt: new Date().toISOString(),
    });
    return res.json({ message: 'Inserat als Promoted markiert.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAllUsers, updateUser, blockUser, getAllListings, updateListing, promoteListing };
