// Schlankes Zugriffs-Log für den Betrieb: Methode, Pfad, Status, Dauer.
// Bewusst ohne IP-Adresse, User-Agent und Query-Parameter (enthalten oft Suchbegriffe oder Tokens) –
// so entstehen keine unnötigen Personendaten in den Logs des Hosting-Anbieters.
function createRequestLogger({ write = line => console.log(line) } = {}) {
  return function requestLogger(req, res, next) {
    const path = req.originalUrl.split('?')[0];
    if (path.startsWith('/api/health')) return next();

    const start = process.hrtime.bigint();
    res.on('finish', () => {
      const ms = Number((process.hrtime.bigint() - start) / 1_000_000n);
      write(`${req.method} ${path} ${res.statusCode} ${ms}ms`);
    });
    next();
  };
}

module.exports = { createRequestLogger };
