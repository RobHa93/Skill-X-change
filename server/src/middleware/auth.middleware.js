const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Nicht autorisiert.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Sitzung abgelaufen. Bitte erneut einloggen.' });
    }
    return res.status(401).json({ error: 'Ungültiges Token.' });
  }
}

function requireAdmin(req, res, next) {
  if (req.user?.userType !== 'admin') {
    return res.status(403).json({ error: 'Zugriff verweigert.' });
  }
  next();
}

module.exports = { authenticate, requireAdmin };
