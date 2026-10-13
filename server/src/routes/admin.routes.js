const express = require('express');
const { getAllUsers, updateUser, blockUser, getAllListings, updateListing, promoteListing } = require('../controllers/admin.controller');
const { authenticate, requireAdmin } = require('../middleware/auth.middleware');
const { adminValidators, adminListingValidators } = require('../validators');

const router = express.Router();

router.use(authenticate, requireAdmin);

router.get('/users', getAllUsers);
router.patch('/users/:id', ...adminValidators.updateUser, updateUser);
router.patch('/users/:id/block', ...adminValidators.userId, blockUser);

router.get('/listings', getAllListings);
router.patch('/listings/:id', ...adminListingValidators.update, updateListing);
router.patch('/listings/:id/promote', ...adminListingValidators.promote, promoteListing);

module.exports = router;
