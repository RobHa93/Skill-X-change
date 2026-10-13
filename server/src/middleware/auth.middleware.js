const jwt = require('jsonwebtoken');
const { getDb } = require('../config/firebase');
const { isAdminUser } = require('../utils/roles');

const JWT_SECRET = process.env.JWT_SECRET;

function unauthorized(res, error, code) {
  return res.status(401).json({ error, ...(code ? { code } : {}) });
}

// Prüft das JWT und lädt den aktuellen Benutzer aus der DB.
// Rolle, Sperre und Token-Version kommen immer aus der DB, nie aus dem Token –
// so greifen Sperren, Rollenentzug und Passwort-Resets sofort.
async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return unauthorized(res, 'Nicht autorisiert.');
  }

  let decoded;
  try {
    decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return unauthorized(res, 'Sitzung abgelaufen. Bitte erneut einloggen.', 'SESSION_EXPIRED');
    }
    return unauthorized(res, 'Ungültiges Token.', 'INVALID_TOKEN');
  }

  try {
    const doc = await getDb().collection('users').doc(decoded.userId).get();
    if (!doc.exists) {
      return unauthorized(res, 'Ungültiges Token.', 'INVALID_TOKEN');
    }

    const user = doc.data();
    if (user.isBlocked) {
      return unauthorized(res, 'Ihr Konto wurde gesperrt. Bitte kontaktieren Sie den Support.', 'ACCOUNT_BLOCKED');
    }
    if ((decoded.tv ?? 0) !== (user.tokenVersion ?? 0)) {
      return unauthorized(res, 'Sitzung abgelaufen. Bitte erneut einloggen.', 'SESSION_EXPIRED');
    }

    const { passwordHash, ...safeUser } = user;
    req.currentUser = safeUser;
    req.user = {
      userId: user.id,
      email: user.email,
      userType: user.userType,
      role: isAdminUser(user) ? 'admin' : 'user',
    };
    next();
  } catch (err) {
    next(err);
  }
}

function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Zugriff verweigert.' });
  }
  next();
}

module.exports = { authenticate, requireAdmin };
