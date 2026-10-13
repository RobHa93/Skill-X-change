const crypto = require('crypto');

// Zentrale Fehlerbehandlung. Clients erhalten nie Stacktraces oder interne Meldungen;
// bei 5xx bekommen sie eine kurze Fehler-ID, mit der sich der Eintrag im Server-Log finden lässt.
// Es werden bewusst keine Request-Bodies geloggt (Passwörter, Nachrichten, Personendaten).
function errorHandler(err, req, res, _next) {
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({ error: 'CORS-Fehler: Zugriff nicht erlaubt.' });
  }

  // Fehler aus express.json()
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Ungültige Anfrage (fehlerhaftes JSON).' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Anfrage ist zu gross.' });
  }

  const status = err.status || err.statusCode || 500;
  if (status < 500) {
    return res.status(status).json({ error: err.message });
  }

  const errorId = crypto.randomBytes(4).toString('hex');
  console.error(
    `[Error ${errorId}] ${req.method} ${req.originalUrl.split('?')[0]} → ${status}`,
    req.user?.userId ? `(user ${req.user.userId})` : '',
    '\n',
    err.stack || err.message,
  );

  return res.status(status).json({ error: 'Ein interner Fehler ist aufgetreten.', errorId });
}

module.exports = { errorHandler };
