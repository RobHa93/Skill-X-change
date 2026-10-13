const { randomUUID } = require('crypto');
const { getDb } = require('../config/firebase');
const { getBucket } = require('../config/storage');
const {
  MAX_IMAGES_PER_LISTING, TYPES, detectImageType, hasExifMetadata, publicImageUrl,
} = require('../utils/images');

// Lädt das Inserat und prüft, ob der aktuelle Benutzer es bearbeiten darf.
async function loadOwnListing(req, res) {
  const doc = await getDb().collection('listings').doc(req.params.id).get();
  if (!doc.exists || doc.data().status === 'deleted') {
    res.status(404).json({ error: 'Inserat nicht gefunden.' });
    return null;
  }
  const listing = doc.data();
  if (listing.ownerId !== req.user.userId && req.user.role !== 'admin') {
    res.status(403).json({ error: 'Keine Berechtigung.' });
    return null;
  }
  return { ref: doc.ref, listing };
}

// ─── POST /api/listings/:id/images ───────────────────────────────────────────
// Body: rohe Bilddaten (image/jpeg, image/png, image/webp), max. 5 MB.

async function uploadImage(req, res, next) {
  try {
    const bucket = getBucket();
    if (!bucket) {
      return res.status(503).json({ error: 'Der Bild-Upload ist derzeit nicht verfügbar.' });
    }

    const loaded = await loadOwnListing(req, res);
    if (!loaded) return;
    const { ref, listing } = loaded;

    const buffer = req.body;
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
      return res.status(415).json({ error: 'Bitte ein Bild im Format JPG, PNG oder WebP hochladen.' });
    }
    const type = detectImageType(buffer);
    if (!type) {
      return res.status(415).json({ error: 'Bitte ein Bild im Format JPG, PNG oder WebP hochladen.' });
    }
    if (hasExifMetadata(buffer, type)) {
      return res.status(422).json({ error: 'Das Bild enthält Metadaten (z. B. Aufnahmeort). Bitte über das Formular hochladen – dort werden sie automatisch entfernt.' });
    }

    const images = Array.isArray(listing.images) ? listing.images.filter(i => i && typeof i === 'object') : [];
    if (images.length >= MAX_IMAGES_PER_LISTING) {
      return res.status(409).json({ error: `Maximal ${MAX_IMAGES_PER_LISTING} Bilder pro Inserat.` });
    }

    const id = randomUUID();
    const downloadToken = randomUUID();
    const path = `listings/${listing.id}/${id}.${TYPES[type].ext}`;
    await bucket.file(path).save(buffer, {
      resumable: false,
      contentType: TYPES[type].contentType,
      metadata: {
        cacheControl: 'public, max-age=31536000, immutable',
        metadata: { firebaseStorageDownloadTokens: downloadToken },
      },
    });

    const image = { id, path, url: publicImageUrl(bucket.name, path, downloadToken), createdAt: new Date().toISOString() };
    await ref.update({ images: [...images, image], updatedAt: new Date().toISOString() });

    return res.status(201).json({ image: { id: image.id, url: image.url } });
  } catch (err) {
    next(err);
  }
}

// ─── DELETE /api/listings/:id/images/:imageId ────────────────────────────────

async function deleteImage(req, res, next) {
  try {
    const loaded = await loadOwnListing(req, res);
    if (!loaded) return;
    const { ref, listing } = loaded;

    const images = Array.isArray(listing.images) ? listing.images : [];
    const image = images.find(i => i && typeof i === 'object' && i.id === req.params.imageId);
    if (!image) return res.status(404).json({ error: 'Bild nicht gefunden.' });

    const bucket = getBucket();
    if (bucket && image.path) await bucket.file(image.path).delete({ ignoreNotFound: true });

    await ref.update({
      images: images.filter(i => i !== image),
      updatedAt: new Date().toISOString(),
    });
    return res.json({ message: 'Bild gelöscht.' });
  } catch (err) {
    next(err);
  }
}

// Entfernt alle Bilddateien eines Inserats (beim Löschen von Inserat oder Konto).
async function deleteListingImageFiles(listingId) {
  const bucket = getBucket();
  if (!bucket) return;
  await bucket.deleteFiles({ prefix: `listings/${listingId}/` });
}

module.exports = { uploadImage, deleteImage, deleteListingImageFiles };
