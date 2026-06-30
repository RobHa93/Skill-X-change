const { getDb } = require('../config/firebase');
const { CANTON_CODES } = require('../utils/cantons');

// ─── Get own profile ─────────────────────────────────────────────────────────

async function getMe(req, res, next) {
  try {
    const db = getDb();
    const doc = await db.collection('users').doc(req.user.userId).get();
    if (!doc.exists) return res.status(404).json({ error: 'Benutzer nicht gefunden.' });
    const { passwordHash, ...user } = doc.data();
    return res.json({ user });
  } catch (err) {
    next(err);
  }
}

// ─── Update own profile ──────────────────────────────────────────────────────

async function updateMe(req, res, next) {
  try {
    const db = getDb();
    const allowedScalarFields = ['firstName', 'lastName', 'displayName', 'businessName', 'phone', 'userType'];

    const updates = {};
    for (const field of allowedScalarFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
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

module.exports = { getMe, updateMe, getMyListings };
