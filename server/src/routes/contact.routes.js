const express = require('express');
const { createLimiter } = require('../utils/rate-limit');
const { sendContactRequest } = require('../controllers/contact.controller');
const { contactValidators } = require('../validators');

const router = express.Router();

const contactLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  max: 20,
  message: 'Zu viele Anfragen. Bitte warten Sie eine Stunde.',
});

router.post('/:id/contact', contactLimiter, ...contactValidators.send, sendContactRequest);

module.exports = router;
