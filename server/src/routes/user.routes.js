const express = require('express');
const { getMe, updateMe, getMyListings } = require('../controllers/user.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { userValidators } = require('../validators');

const router = express.Router();

router.use(authenticate);

router.get('/me', getMe);
router.patch('/me', ...userValidators.updateMe, updateMe);
router.get('/me/listings', getMyListings);

module.exports = router;
