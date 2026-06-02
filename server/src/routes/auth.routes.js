const express = require('express');
const rateLimit = require('express-rate-limit');
const { register, login, logout, me, forgotPassword, resetPassword } = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authValidators } = require('../validators');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Zu viele Versuche. Bitte warten Sie 15 Minuten.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const resetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { error: 'Zu viele Passwort-Reset-Anfragen. Bitte warten Sie eine Stunde.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/register', authLimiter, ...authValidators.register, register);
router.post('/login', authLimiter, ...authValidators.login, login);
router.post('/logout', authenticate, logout);
router.post('/forgot-password', resetLimiter, ...authValidators.forgotPassword, forgotPassword);
router.post('/reset-password', resetLimiter, ...authValidators.resetPassword, resetPassword);
router.get('/me', authenticate, me);

module.exports = router;
