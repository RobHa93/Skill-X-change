const express = require('express');
const { createLimiter } = require('../utils/rate-limit');
const { register, login, logout, me, forgotPassword, resetPassword, verifyEmail, resendVerification } = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authValidators } = require('../validators');

const router = express.Router();

const authLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Zu viele Versuche. Bitte warten Sie 15 Minuten.',
});

const verifyLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Zu viele Versuche. Bitte warten Sie 15 Minuten.',
});

const resetLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: 'Zu viele Passwort-Reset-Anfragen. Bitte warten Sie eine Stunde.',
});

router.post('/register', authLimiter, ...authValidators.register, register);
router.post('/login', authLimiter, ...authValidators.login, login);
router.post('/logout', authenticate, logout);
router.post('/forgot-password', resetLimiter, ...authValidators.forgotPassword, forgotPassword);
router.post('/reset-password', resetLimiter, ...authValidators.resetPassword, resetPassword);
router.get('/me', authenticate, me);
router.post('/verify-email', verifyLimiter, ...authValidators.verifyEmail, verifyEmail);
router.post('/resend-verification', resetLimiter, authenticate, resendVerification);

module.exports = router;
