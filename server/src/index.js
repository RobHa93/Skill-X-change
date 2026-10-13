require('dotenv').config();
const { validateEnv } = require('./config/env');

try {
  const { warnings } = validateEnv();
  warnings.forEach(w => console.warn(`[Config] Warnung: ${w}`));
} catch (err) {
  console.error(`[Config] ${err.message}`);
  process.exit(1);
}

const app = require('./app');

const PORT = process.env.PORT || 5000;

process.on('unhandledRejection', reason => {
  console.error('[Process] Unbehandelte Promise-Ablehnung:', reason instanceof Error ? reason.stack : reason);
});

const server = app.listen(PORT, () => {
  console.log(`[Server] Running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});

// Sauberes Herunterfahren (Neustart/Deployment beim Hosting-Anbieter):
// keine neuen Verbindungen annehmen, laufende Anfragen noch beenden, spätestens nach 10 s stoppen.
function shutdown(signal) {
  console.log(`[Server] ${signal} empfangen – fahre herunter …`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
