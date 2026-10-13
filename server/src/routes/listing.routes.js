const express = require('express');
const { getListings, getListing, createListing, updateListing, deleteListing } = require('../controllers/listing.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { listingValidators } = require('../validators');
const { uploadImage, deleteImage } = require('../controllers/image.controller');
const { createLimiter } = require('../utils/rate-limit');
const { MAX_IMAGE_BYTES } = require('../utils/images');

const uploadLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 40,
  message: 'Zu viele Uploads. Bitte warten Sie 15 Minuten.',
});

// Rohe Bilddaten nur für die erlaubten Typen; andere Content-Types landen nicht als Buffer im Body (→ 415)
const rawImage = express.raw({ type: ['image/jpeg', 'image/png', 'image/webp'], limit: MAX_IMAGE_BYTES });

const router = express.Router();

router.get('/', ...listingValidators.search, getListings);
router.get('/:id', ...listingValidators.ownerRead, getListing);
router.post('/', authenticate, ...listingValidators.create, createListing);
router.patch('/:id', authenticate, ...listingValidators.update, updateListing);
router.delete('/:id', authenticate, ...listingValidators.ownerRead, deleteListing);
router.post('/:id/images', authenticate, uploadLimiter, ...listingValidators.ownerRead, rawImage, uploadImage);
router.delete('/:id/images/:imageId', authenticate, ...listingValidators.ownerRead, deleteImage);

module.exports = router;
