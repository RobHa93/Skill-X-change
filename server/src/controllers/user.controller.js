const { getDb } = require('../config/firebase');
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

module.exports = { getMe, updateMe, getMyListings, getMyListing };
