const express = require('express');
const { getMe, updateMe, getMyListings, getMyListing } = require('../controllers/user.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { userValidators, listingValidators } = require('../validators');

const router = express.Router();

router.use(authenticate);

router.get('/me', getMe);
router.patch('/me', ...userValidators.updateMe, updateMe);
router.get('/me/listings', getMyListings);
router.get('/me/listings/:id', ...listingValidators.ownerRead, getMyListing);

module.exports = router;
