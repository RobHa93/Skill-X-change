const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const { createLimiter } = require('./utils/rate-limit');
const { parseTrustProxy } = require('./config/env');

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const listingRoutes = require('./routes/listing.routes');
const contactRoutes = require('./routes/contact.routes');
const adminRoutes = require('./routes/admin.routes');
const { errorHandler } = require('./middleware/error.middleware');

const app = express();

// ─── Proxy ───────────────────────────────────────────────────────────────────
// Hinter einem Reverse Proxy (TRUST_PROXY=1) wird die echte Client-IP für Rate-Limits verwendet.
app.set('trust proxy', parseTrustProxy(process.env.TRUST_PROXY));
app.disable('x-powered-by');

// ─── Security Headers ────────────────────────────────────────────────────────
app.use(helmet());

// ─── CORS ────────────────────────────────────────────────────────────────────
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173').split(',').map(o => o.trim());
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

// ─── Body Parser ─────────────────────────────────────────────────────────────
// Die API nimmt nur JSON an. 100 KB reichen für alle Formulare (Beschreibung max. 2000 Zeichen);
// Bild-Uploads laufen später über einen eigenen Endpunkt.
app.use(express.json({ limit: '100kb' }));

// ─── Global Rate Limit ───────────────────────────────────────────────────────
const globalLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: 'Zu viele Anfragen. Bitte versuchen Sie es später erneut.',
});
app.use(globalLimiter);

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/listings', contactRoutes);
app.use('/api/admin', adminRoutes);

// ─── Health Check ────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ error: 'Route nicht gefunden.' }));

// ─── Error Handler ───────────────────────────────────────────────────────────
app.use(errorHandler);

module.exports = app;
