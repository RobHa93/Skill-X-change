const { v4: uuidv4 } = require('uuid');
const xss = require('xss');
const { getDb } = require('../config/firebase');

const ALLOWED_FIELDS = [
  'title', 'description', 'type', 'category', 'subCategory',
  'price', 'priceType',
  'availableInCantons', 'fulfillmentType',
  'images',
  'contactEmail', 'contactPhone', 'status',
];

function sanitizeListing(data) {
  const result = {};
  for (const key of ALLOWED_FIELDS) {
    if (data[key] !== undefined) {
      if (Array.isArray(data[key])) {
        result[key] = data[key].map(v => typeof v === 'string' ? xss(v) : v);
      } else {
        result[key] = typeof data[key] === 'string' ? xss(data[key]) : data[key];
      }
    }
  }
  return result;
}

// ─── GET /api/listings ───────────────────────────────────────────────────────

async function getListings(req, res, next) {
  try {
    const db = getDb();
    const {
      type, category, canton, fulfillmentType,
      minPrice, maxPrice, sort, search,
      page = 1, limit = 20,
    } = req.query;

    const snapshot = await db.collection('listings').where('status', '==', 'active').get();
    let listings = snapshot.docs.map(d => d.data());

    // In-memory filters
    if (type) listings = listings.filter(l => l.type === type);
    if (category) listings = listings.filter(l => l.category === category);

    // Kanton-Filter: Inserat muss den gesuchten Kanton in availableInCantons haben
    if (canton) {
      listings = listings.filter(l =>
        Array.isArray(l.availableInCantons)
          ? l.availableInCantons.includes(canton)
          : false
      );
    }

    if (fulfillmentType) {
      listings = listings.filter(l => l.fulfillmentType === fulfillmentType);
    }

    if (minPrice !== undefined) listings = listings.filter(l => Number(l.price) >= Number(minPrice));
    if (maxPrice !== undefined) listings = listings.filter(l => Number(l.price) <= Number(maxPrice));

    if (search) {
      const q = search.toLowerCase();
      listings = listings.filter(l =>
        l.title?.toLowerCase().includes(q) || l.description?.toLowerCase().includes(q)
      );
    }

    // Sort
    if (sort === 'priceAsc') listings.sort((a, b) => Number(a.price) - Number(b.price));
    else if (sort === 'priceDesc') listings.sort((a, b) => Number(b.price) - Number(a.price));
    else listings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Promoted always first
    listings.sort((a, b) => {
      if (a.isPromoted && !b.isPromoted) return -1;
      if (!a.isPromoted && b.isPromoted) return 1;
      return 0;
    });

    // Pagination
    const pageNum = Math.max(1, parseInt(page, 10));
    const pageSize = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const total = listings.length;
    const paginated = listings.slice((pageNum - 1) * pageSize, pageNum * pageSize);

    return res.json({ listings: paginated, total, page: pageNum, limit: pageSize });
  } catch (err) {
    next(err);
  }
}

// ─── GET /api/listings/:id ───────────────────────────────────────────────────

async function getListing(req, res, next) {
  try {
    const db = getDb();
    const doc = await db.collection('listings').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ error: 'Inserat nicht gefunden.' });
    const listing = doc.data();
    if (listing.status === 'deleted') return res.status(404).json({ error: 'Inserat nicht gefunden.' });

    // Öffentliche Anbieterdaten: nur Kanton anzeigen, nie Wohnort
    const ownerDoc = await db.collection('users').doc(listing.ownerId).get();
    const ownerData = ownerDoc.exists ? ownerDoc.data() : {};
    const ownerLocation = ownerData.location;

    const owner = {
      displayName: ownerData.displayName,
      userType: ownerData.userType,
      businessName: ownerData.businessName,
      isBusinessVerified: ownerData.isBusinessVerified,
      // Nur Kanton weitergeben, nie city oder plain-String-Wohnort
      location: ownerLocation && typeof ownerLocation === 'object'
        ? { canton: ownerLocation.canton }
        : null,
    };

    return res.json({ listing: { ...listing, owner } });
  } catch (err) {
    next(err);
  }
}

// ─── POST /api/listings ──────────────────────────────────────────────────────

async function createListing(req, res, next) {
  try {
    const db = getDb();
    const id = uuidv4();
    const now = new Date().toISOString();

    const userDoc = await db.collection('users').doc(req.user.userId).get();
    const user = userDoc.data();

    const sanitized = sanitizeListing(req.body);

    const listing = {
      id,
      ownerId: req.user.userId,
      providerType: user.userType === 'business' ? 'business' : 'private',
      isPromoted: false,
      promotedUntil: null,
      promotionType: null,
      promotionPrice: null,
      status: 'active',
      createdAt: now,
      updatedAt: now,
      ...sanitized,
    };

    await db.collection('listings').doc(id).set(listing);
    return res.status(201).json({ listing });
  } catch (err) {
    next(err);
  }
}

// ─── PATCH /api/listings/:id ─────────────────────────────────────────────────

async function updateListing(req, res, next) {
  try {
    const db = getDb();
    const doc = await db.collection('listings').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ error: 'Inserat nicht gefunden.' });

    const listing = doc.data();
    if (listing.ownerId !== req.user.userId && req.user.userType !== 'admin') {
      return res.status(403).json({ error: 'Keine Berechtigung.' });
    }
    if (listing.status === 'deleted') return res.status(404).json({ error: 'Inserat nicht gefunden.' });

    const sanitized = sanitizeListing(req.body);
    const updates = { ...sanitized, updatedAt: new Date().toISOString() };

    await doc.ref.update(updates);
    const updated = await doc.ref.get();
    return res.json({ listing: updated.data() });
  } catch (err) {
    next(err);
  }
}

// ─── DELETE /api/listings/:id ────────────────────────────────────────────────

async function deleteListing(req, res, next) {
  try {
    const db = getDb();
    const doc = await db.collection('listings').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ error: 'Inserat nicht gefunden.' });

    const listing = doc.data();
    if (listing.ownerId !== req.user.userId && req.user.userType !== 'admin') {
      return res.status(403).json({ error: 'Keine Berechtigung.' });
    }

    await doc.ref.update({ status: 'deleted', updatedAt: new Date().toISOString() });
    return res.json({ message: 'Inserat gelöscht.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getListings, getListing, createListing, updateListing, deleteListing };
