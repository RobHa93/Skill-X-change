const { v4: uuidv4 } = require('uuid');
const xss = require('xss');
const { getDb } = require('../config/firebase');

const ALLOWED_FIELDS = [
  'title', 'description', 'type', 'category', 'subCategory',
  'price', 'priceType', 'location', 'images',
  'contactEmail', 'contactPhone', 'status',
];

function sanitizeListing(data) {
  const result = {};
  for (const key of ALLOWED_FIELDS) {
    if (data[key] !== undefined) {
      result[key] = typeof data[key] === 'string' ? xss(data[key]) : data[key];
    }
  }
  return result;
}

// ─── GET /api/listings ───────────────────────────────────────────────────────

async function getListings(req, res, next) {
  try {
    const db = getDb();
    const { type, category, location, minPrice, maxPrice, sort, search, page = 1, limit = 20 } = req.query;

    // Fetch all active listings, filter/sort in memory (avoids composite index requirement)
    const snapshot = await db.collection('listings').where('status', '==', 'active').get();
    let listings = snapshot.docs.map(d => d.data());

    // In-memory filters
    if (type) listings = listings.filter(l => l.type === type);
    if (category) listings = listings.filter(l => l.category === category);
    if (location) {
      const loc = location.toLowerCase();
      listings = listings.filter(l => l.location?.toLowerCase().includes(loc));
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

    // Fetch owner info (public only)
    const ownerDoc = await db.collection('users').doc(listing.ownerId).get();
    const ownerData = ownerDoc.exists ? ownerDoc.data() : {};
    const owner = {
      displayName: ownerData.displayName,
      userType: ownerData.userType,
      businessName: ownerData.businessName,
      isBusinessVerified: ownerData.isBusinessVerified,
      location: ownerData.location,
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

    // Soft delete
    await doc.ref.update({ status: 'deleted', updatedAt: new Date().toISOString() });
    return res.json({ message: 'Inserat gelöscht.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getListings, getListing, createListing, updateListing, deleteListing };
