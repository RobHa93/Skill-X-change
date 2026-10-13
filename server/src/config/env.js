// Prüft die Konfiguration beim Start. Fehlt etwas Wichtiges, startet der Server gar nicht erst –
// statt später mit 500-Fehlern oder kaputten Links (z. B. "undefined/reset-password/…") zu laufen.

const REQUIRED = [
  'JWT_SECRET',
  'FIREBASE_PROJECT_ID',
  'FIREBASE_CLIENT_EMAIL',
  'FIREBASE_PRIVATE_KEY',
  'FRONTEND_URL',
  'SMTP_HOST',
  'SMTP_USER',
  'SMTP_PASS',
];

const MIN_JWT_SECRET_LENGTH = 32;

function validateEnv(env = process.env) {
  const errors = [];
  const warnings = [];
  const isProduction = env.NODE_ENV === 'production';

  for (const key of REQUIRED) {
    if (!env[key] || !String(env[key]).trim()) errors.push(`${key} fehlt.`);
  }

  if (env.JWT_SECRET && env.JWT_SECRET.length < MIN_JWT_SECRET_LENGTH) {
    const msg = `JWT_SECRET ist zu kurz (mind. ${MIN_JWT_SECRET_LENGTH} Zeichen).`;
    if (isProduction) errors.push(msg);
    else warnings.push(msg);
  }

  if (env.FRONTEND_URL) {
    for (const raw of env.FRONTEND_URL.split(',')) {
      const url = raw.trim();
      let parsed;
      try {
        parsed = new URL(url);
      } catch {
        errors.push(`FRONTEND_URL enthält eine ungültige URL: "${url}".`);
        continue;
      }
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        errors.push(`FRONTEND_URL muss mit http:// oder https:// beginnen: "${url}".`);
      } else if (url.endsWith('/')) {
        errors.push(`FRONTEND_URL darf nicht mit einem Schrägstrich enden: "${url}".`);
      } else if (isProduction && parsed.protocol !== 'https:') {
        warnings.push(`FRONTEND_URL verwendet in Produktion kein HTTPS: "${url}".`);
      }
    }
  }

  if (env.FIREBASE_PRIVATE_KEY && !env.FIREBASE_PRIVATE_KEY.includes('BEGIN PRIVATE KEY')) {
    errors.push('FIREBASE_PRIVATE_KEY hat nicht das erwartete PEM-Format (-----BEGIN PRIVATE KEY-----).');
  }

  if (!env.FIREBASE_STORAGE_BUCKET) {
    warnings.push('FIREBASE_STORAGE_BUCKET ist nicht gesetzt – der Bild-Upload für Inserate ist deaktiviert.');
  }

  if (env.TRUST_PROXY === undefined && isProduction) {
    warnings.push('TRUST_PROXY ist nicht gesetzt. Hinter einem Reverse Proxy (Render, Railway, Nginx …) auf 1 setzen, sonst teilen sich alle Benutzer ein Rate-Limit.');
  }

  if (errors.length) {
    throw new Error(`Ungültige Konfiguration:\n  - ${errors.join('\n  - ')}`);
  }
  return { warnings };
}

// Wert für app.set('trust proxy'): Anzahl Proxy-Hops, true/false oder eine Express-Voreinstellung (z. B. 'loopback').
function parseTrustProxy(value) {
  if (value === undefined || value === null) return false;
  const v = String(value).trim();
  if (v === '' || v === 'false') return false;
  if (v === 'true') return true;
  if (/^\d+$/.test(v)) return Number(v);
  return v;
}

module.exports = { validateEnv, parseTrustProxy };
