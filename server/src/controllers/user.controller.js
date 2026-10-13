const bcrypt = require('bcrypt');
const { getDb } = require('../config/firebase');
const { isAdminUser } = require('../utils/roles');
const { deleteListingImageFiles } = require('./image.controller');

const { signToken } = require('../utils/auth-token');

const SALT_ROUNDS = 12;
const { CANTON_CODES } = require('../utils/cantons');

// ─── Get own profile ─────────────────────────────────────────────────────────

function getMe(req, res) {
  // authenticate hat den Benutzer bereits geladen und geprüft
  return res.json({ user: req.currentUser });
}

// ─── Update own profile ──────────────────────────────────────────────────────

// Bewusst keine Felder wie role, isBlocked, isBusinessVerified, email oder tokenVersion.
const SELF_EDITABLE_FIELDS = ['firstName', 'lastName', 'businessName', 'phone', 'userType'];

async function updateMe(req, res, next) {
  try {
    const db = getDb();
    const current = req.currentUser;

    const updates = {};
    for (const field of SELF_EDITABLE_FIELDS) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    // Legacy-Admins (userType 'admin') dürfen ihren Kontotyp nicht ändern, sonst verlören sie ihre Rechte
    if (current.userType === 'admin') delete updates.userType;

    if (updates.businessName === '') updates.businessName = null;
    if (updates.phone === '') updates.phone = null;

    if (updates.firstName !== undefined || updates.lastName !== undefined) {
      updates.displayName = `${updates.firstName ?? current.firstName} ${updates.lastName ?? current.lastName}`;
    }

    // location als Objekt { city, canton } behandeln
    if (req.body.location !== undefined) {
      const loc = req.body.location;
      if (loc && typeof loc === 'object') {
        updates.location = {
          city: typeof loc.city === 'string' ? loc.city.trim().slice(0, 100) : '',
          canton: CANTON_CODES.includes(loc.canton) ? loc.canton : '',
        };
      } else if (loc === null) {
        updates.location = null;
      }
      // Legacy-String-Location wird ignoriert (kein Update)
    }

    updates.updatedAt = new Date().toISOString();

    await db.collection('users').doc(req.user.userId).update(updates);

    const doc = await db.collection('users').doc(req.user.userId).get();
    const { passwordHash, ...user } = doc.data();
    return res.json({ user });
  } catch (err) {
    next(err);
  }
}

// ─── Get own listings ────────────────────────────────────────────────────────

async function getMyListings(req, res, next) {
  try {
    const db = getDb();
    const snapshot = await db.collection('listings')
      .where('ownerId', '==', req.user.userId)
      .get();

    const listings = snapshot.docs
      .map(d => d.data())
      .filter(l => l.status !== 'deleted')
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return res.json({ listings });
  } catch (err) {
    next(err);
  }
}

// Einzelnes eigenes Inserat inkl. nicht-öffentlicher (inaktiv/gesperrt) – z. B. für das Bearbeitungsformular.
// Für Fremde 404 statt 403, damit die Existenz nicht verraten wird. Admins sehen alle.
async function getMyListing(req, res, next) {
  try {
    const doc = await getDb().collection('listings').doc(req.params.id).get();
    const listing = doc.exists ? doc.data() : null;
    const allowed = listing
      && listing.status !== 'deleted'
      && (listing.ownerId === req.user.userId || req.user.role === 'admin');
    if (!allowed) return res.status(404).json({ error: 'Inserat nicht gefunden.' });
    return res.json({ listing });
  } catch (err) {
    next(err);
  }
}

// ─── Passwort ändern ─────────────────────────────────────────────────────────

// Beendet alle anderen Sitzungen (tokenVersion + 1) und gibt der aktuellen ein neues Token.
async function changePassword(req, res, next) {
  try {
    const db = getDb();
    const userRef = db.collection('users').doc(req.user.userId);
    const user = (await userRef.get()).data();
    const { currentPassword, newPassword } = req.body;

    // 400 statt 401: ein falsches Passwort soll die laufende Sitzung nicht beenden
    if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
      return res.status(400).json({ error: 'Das aktuelle Passwort ist falsch.' });
    }
    if (await bcrypt.compare(newPassword, user.passwordHash)) {
      return res.status(400).json({ error: 'Das neue Passwort muss sich vom bisherigen unterscheiden.' });
    }

    const tokenVersion = (user.tokenVersion ?? 0) + 1;
    await userRef.update({
      passwordHash: await bcrypt.hash(newPassword, SALT_ROUNDS),
      tokenVersion,
      updatedAt: new Date().toISOString(),
    });

    const token = signToken({ ...user, tokenVersion });
    return res.json({ message: 'Passwort geändert. Andere Geräte wurden abgemeldet.', token });
  } catch (err) {
    next(err);
  }
}

// ─── Konto löschen ───────────────────────────────────────────────────────────

async function deleteAllWhere(db, collection, field, value) {
  const snapshot = await db.collection(collection).where(field, '==', value).get();
  const docs = snapshot.docs;
  // Firestore-Batches sind auf 500 Operationen begrenzt
  for (let i = 0; i < docs.length; i += 400) {
    const batch = db.batch();
    docs.slice(i, i + 400).forEach(doc => batch.delete(doc.ref));
    await batch.commit();
  }
  return docs.length;
}

// Löscht das Konto endgültig inkl. Inseraten, erhaltenen Kontaktanfragen und offenen Tokens.
async function deleteMe(req, res, next) {
  try {
    const db = getDb();
    const userRef = db.collection('users').doc(req.user.userId);
    const user = (await userRef.get()).data();

    if (isAdminUser(user)) {
      return res.status(400).json({ error: 'Admin-Konten können nicht selbst gelöscht werden.' });
    }
    if (!(await bcrypt.compare(req.body.password, user.passwordHash))) {
      return res.status(400).json({ error: 'Das Passwort ist falsch.' });
    }

    const ownListings = await db.collection('listings').where('ownerId', '==', user.id).get();
    for (const doc of ownListings.docs) await deleteListingImageFiles(doc.id);
    await deleteAllWhere(db, 'listings', 'ownerId', user.id);
    await deleteAllWhere(db, 'contactRequests', 'ownerId', user.id);
    await deleteAllWhere(db, 'passwordResetTokens', 'userId', user.id);
    await deleteAllWhere(db, 'emailVerificationTokens', 'userId', user.id);
    await userRef.delete();

    return res.json({ message: 'Dein Konto und alle zugehörigen Daten wurden gelöscht.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getMe, updateMe, getMyListings, getMyListing, changePassword, deleteMe };
