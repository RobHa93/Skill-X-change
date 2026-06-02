function errorHandler(err, req, res, _next) {
  // Log internally but never expose stack traces
  console.error('[Error]', err.message);

  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({ error: 'CORS-Fehler: Zugriff nicht erlaubt.' });
  }

  const status = err.status || err.statusCode || 500;
  const message = status < 500 ? err.message : 'Ein interner Fehler ist aufgetreten.';

  return res.status(status).json({ error: message });
}

module.exports = { errorHandler };
