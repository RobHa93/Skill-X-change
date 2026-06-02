const express = require('express');
const rateLimit = require('express-rate-limit');
const { sendContactRequest } = require('../controllers/contact.controller');
const { contactValidators } = require('../validators');

const router = express.Router();

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  message: { error: 'Zu viele Anfragen. Bitte warten Sie eine Stunde.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/:id/contact', contactLimiter, ...contactValidators.send, sendContactRequest);

module.exports = router;
