const express = require('express');
const { getMe, updateMe, getMyListings, getMyListing, changePassword, deleteMe } = require('../controllers/user.controller');
const { createLimiter } = require('../utils/rate-limit');
const { authenticate } = require('../middleware/auth.middleware');
const { userValidators, listingValidators } = require('../validators');

const router = express.Router();

// Passwortprüfungen begrenzen (Schutz vor Durchprobieren mit gestohlener Sitzung)
const passwordLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Zu viele Versuche. Bitte warten Sie 15 Minuten.',
});

router.use(authenticate);

router.get('/me', getMe);
router.patch('/me', ...userValidators.updateMe, updateMe);
router.patch('/me/password', passwordLimiter, ...userValidators.changePassword, changePassword);
router.delete('/me', passwordLimiter, ...userValidators.deleteMe, deleteMe);
router.get('/me/listings', getMyListings);
router.get('/me/listings/:id', ...listingValidators.ownerRead, getMyListing);

module.exports = router;
