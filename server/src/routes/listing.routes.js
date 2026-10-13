const express = require('express');
const { getListings, getListing, createListing, updateListing, deleteListing } = require('../controllers/listing.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { listingValidators } = require('../validators');

const router = express.Router();

router.get('/', ...listingValidators.search, getListings);
router.get('/:id', ...listingValidators.ownerRead, getListing);
router.post('/', authenticate, ...listingValidators.create, createListing);
router.patch('/:id', authenticate, ...listingValidators.update, updateListing);
router.delete('/:id', authenticate, deleteListing);

module.exports = router;
