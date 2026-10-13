const rateLimit = require('express-rate-limit');

// Einheitliche Rate-Limiter. In automatisierten Tests (NODE_ENV=test) deaktiviert,
// ausser ein Test schaltet sie explizit ein (RATE_LIMIT_IN_TESTS=true).
function createLimiter({ windowMs, max, message }) {
  return rateLimit({
    windowMs,
    max,
    message: { error: message },
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === 'test' && process.env.RATE_LIMIT_IN_TESTS !== 'true',
  });
}

module.exports = { createLimiter };
