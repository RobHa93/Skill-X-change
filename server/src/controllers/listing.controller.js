const { randomUUID } = require('crypto');
const { getDb } = require('../config/firebase');
const { checkListingConsistency, MAX_LISTINGS_PER_USER } = require('../utils/listing-options');
const { publicDisplayName } = require('../utils/public-user');
const { isEmailVerified } = require('../utils/account');
const { publicImages } = require('../utils/images');
const { deleteListingImageFiles } = require('./image.controller');

// Felder, die der Besitzer setzen darf. status ist nur beim Ändern erlaubt (siehe updateListing).
// Bewusst nicht enthalten: id, ownerId, providerType, isPromoted/promotion*, createdAt, images, subCategory
// und contactEmail (Kontaktanfragen gehen immer an die Konto-E-Mail).
// Texte werden unverändert gespeichert – React escaped bei der Anzeige, E-Mail-Vorlagen beim Versand.
const OWNER_FIELDS = [
  'title', 'description', 'type', 'category',
  'price', 'priceType',
  'availableInCantons', 'fulfillmentType',
  'contactPhone',
];

function pickOwnerFields(data) {
  const result = {};
  for (const key of OWNER_FIELDS) {
    if (data[key] === undefined) continue;
    const value = data[key];
    if (Array.isArray(value)) {
      result[key] = [...new Set(value)];
    } else {
      result[key] = value;
    }
  }
  if (result.contactPhone === '') result.contactPhone = null;
  return result;
}

function isPromotionActive(listing) {
  if (!listing.isPromoted) return false;
  if (!listing.promotedUntil) return true;
  return new Date(listing.promotedUntil) > new Date();
}

// Öffentliche Sicht auf ein Inserat: keine Kontakt-E-Mail, keine internen Promotion-Daten.
function toPublicListing(listing) {
  const { contactEmail, promotionPrice, promotionType, images, ...rest } = listing;
  return { ...rest, images: publicImages(images), isPromoted: isPromotionActive(listing) };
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
    let listings = snapshot.docs.map(d => toPublicListing(d.data()));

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

    // Preisfilter: Inserate "Nach Absprache" (ohne Preis) passen zu keinem Preisbereich
    const hasPrice = l => l.price !== null && l.price !== undefined && l.price !== '' && !Number.isNaN(Number(l.price));
    if (minPrice !== undefined) listings = listings.filter(l => hasPrice(l) && Number(l.price) >= minPrice);
    if (maxPrice !== undefined) listings = listings.filter(l => hasPrice(l) && Number(l.price) <= maxPrice);

    if (search) {
      const q = search.toLowerCase();
      listings = listings.filter(l =>
        l.title?.toLowerCase().includes(q) || l.description?.toLowerCase().includes(q)
      );
    }

    // Sort – Inserate ohne Preis stehen bei Preissortierung immer am Ende
    const byPrice = direction => (a, b) => {
      if (!hasPrice(a) || !hasPrice(b)) return Number(hasPrice(b)) - Number(hasPrice(a));
      return direction * (Number(a.price) - Number(b.price));
    };
    if (sort === 'priceAsc') listings.sort(byPrice(1));
    else if (sort === 'priceDesc') listings.sort(byPrice(-1));
    else listings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Aktuell beworbene Inserate zuerst (isPromoted ist bereits um abgelaufene Boosts bereinigt)
    listings.sort((a, b) => Number(b.isPromoted) - Number(a.isPromoted));

    // Pagination (page/limit sind durch den Validator bereits geprüfte Zahlen)
    const pageNum = page;
    const pageSize = limit;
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
    // Öffentlich nur aktive Inserate – inaktive, gesperrte und gelöschte sind nicht auffindbar
    if (!doc.exists || doc.data().status !== 'active') {
      return res.status(404).json({ error: 'Inserat nicht gefunden.' });
    }
    const listing = doc.data();

    // Öffentliche Anbieterdaten: nur Kanton anzeigen, nie Wohnort
    const ownerDoc = await db.collection('users').doc(listing.ownerId).get();
    const ownerData = ownerDoc.exists ? ownerDoc.data() : {};
    // Inserate gesperrter Anbieter sind nicht öffentlich (auch Altfälle vor der automatischen Sperrung)
    if (ownerData.isBlocked) return res.status(404).json({ error: 'Inserat nicht gefunden.' });
    const ownerLocation = ownerData.location;

    const owner = {
      // Nur "Vorname N." – der volle Name bleibt privat
      displayName: publicDisplayName(ownerData),
      userType: ownerData.userType === 'business' ? 'business' : 'private',
      businessName: ownerData.businessName,
      isBusinessVerified: ownerData.isBusinessVerified,
      // Nur Kanton weitergeben, nie city oder plain-String-Wohnort
      location: ownerLocation && typeof ownerLocation === 'object'
        ? { canton: ownerLocation.canton }
        : null,
    };

    return res.json({ listing: { ...toPublicListing(listing), owner } });
  } catch (err) {
    next(err);
  }
}

// Gelöschte Inserate zählen nicht zur Obergrenze, inaktive und gesperrte schon.
async function countOwnListings(db, ownerId) {
  const snap = await db.collection('listings').where('ownerId', '==', ownerId).get();
  return snap.docs.filter(doc => doc.data().status !== 'deleted').length;
}

// ─── POST /api/listings ──────────────────────────────────────────────────────

async function createListing(req, res, next) {
  try {
    const db = getDb();
    const id = randomUUID();
    const now = new Date().toISOString();

    if (!isEmailVerified(req.currentUser)) {
      return res.status(403).json({
        error: 'Bitte bestätige zuerst deine E-Mail-Adresse, um Inserate zu veröffentlichen.',
        code: 'EMAIL_NOT_VERIFIED',
      });
    }

    const fields = pickOwnerFields(req.body);
    const consistencyError = checkListingConsistency(fields);
    if (consistencyError) return res.status(422).json({ error: consistencyError });

    if (req.user.role !== 'admin' && await countOwnListings(db, req.user.userId) >= MAX_LISTINGS_PER_USER) {
      return res.status(409).json({
        error: `Du kannst höchstens ${MAX_LISTINGS_PER_USER} Inserate haben. Lösche ein bestehendes Inserat, um ein neues zu erstellen.`,
        code: 'LISTING_LIMIT_REACHED',
      });
    }

    const listing = {
      price: null,
      contactPhone: null,
      ...fields,
      id,
      ownerId: req.user.userId,
      providerType: req.currentUser.userType === 'business' ? 'business' : 'private',
      isPromoted: false,
      promotedUntil: null,
      promotionType: null,
      promotionPrice: null,
      status: 'active',
      createdAt: now,
      updatedAt: now,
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
    if (listing.ownerId !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Keine Berechtigung.' });
    }
    if (listing.status === 'deleted') return res.status(404).json({ error: 'Inserat nicht gefunden.' });

    const updates = pickOwnerFields(req.body);

    // Status: Besitzer nur active/inactive (Validator). Ein von der Moderation gesperrtes
    // Inserat kann nur ein Admin über /api/admin/listings wieder freigeben.
    if (req.body.status !== undefined && req.body.status !== listing.status) {
      if (listing.status === 'suspended') {
        return res.status(403).json({ error: 'Dieses Inserat wurde von der Moderation gesperrt und kann nicht selbst aktiviert werden.' });
      }
      updates.status = req.body.status;
    }

    // Nur prüfen, wenn abhängige Felder geändert werden – ältere Inserate ohne fulfillmentType
    // sollen sich weiterhin aktivieren/deaktivieren und im Text bearbeiten lassen.
    const touchesDependentFields = ['type', 'category', 'priceType', 'fulfillmentType'].some(f => f in updates);
    if (touchesDependentFields) {
      const consistencyError = checkListingConsistency({ ...listing, ...updates });
      if (consistencyError) return res.status(422).json({ error: consistencyError });
    }

    updates.updatedAt = new Date().toISOString();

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
    if (listing.ownerId !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Keine Berechtigung.' });
    }

    await deleteListingImageFiles(listing.id);
    await doc.ref.update({ status: 'deleted', images: [], updatedAt: new Date().toISOString() });
    return res.json({ message: 'Inserat gelöscht.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getListings, getListing, createListing, updateListing, deleteListing, toPublicListing };
