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

app.listen(PORT, () => {
  console.log(`[Server] Running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});
