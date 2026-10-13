const { getDb } = require('../config/firebase');
const { isAdminUser } = require('../utils/roles');

// ─── Users ───────────────────────────────────────────────────────────────────

async function getAllUsers(req, res, next) {
  try {
    const db = getDb();
    const { page = 1, limit = 50 } = req.query;
    const snapshot = await db.collection('users').get();

    const users = snapshot.docs
      .map(d => { const { passwordHash, ...user } = d.data(); return user; })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const pageNum = parseInt(page, 10);
    const pageSize = parseInt(limit, 10);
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
    return res.json({ message: 'Benutzer gesperrt.' });
  } catch (err) {
    next(err);
  }
}

// ─── Listings ────────────────────────────────────────────────────────────────

async function getAllListings(req, res, next) {
  try {
    const db = getDb();
    const { page = 1, limit = 50, status } = req.query;
    const snapshot = await db.collection('listings').get();
    let listings = snapshot.docs.map(d => d.data());
    if (status) listings = listings.filter(l => l.status === status);
    listings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const pageNum = parseInt(page, 10);
    const pageSize = parseInt(limit, 10);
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
