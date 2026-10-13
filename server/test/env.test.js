const { test } = require('node:test');
const assert = require('node:assert/strict');
const { validateEnv, parseTrustProxy } = require('../src/config/env');

const validEnv = {
  NODE_ENV: 'production',
  JWT_SECRET: 'x'.repeat(48),
  FIREBASE_PROJECT_ID: 'projekt',
  FIREBASE_CLIENT_EMAIL: 'svc@projekt.iam.gserviceaccount.com',
  FIREBASE_PRIVATE_KEY: '-----BEGIN PRIVATE KEY-----\\nabc\\n-----END PRIVATE KEY-----\\n',
  FRONTEND_URL: 'https://skillxchange.ch',
  SMTP_HOST: 'smtp.example.ch',
  SMTP_USER: 'mailer',
  SMTP_PASS: 'geheim',
  TRUST_PROXY: '1',
  FIREBASE_STORAGE_BUCKET: 'projekt.firebasestorage.app',
};

test('gültige Konfiguration wird akzeptiert', () => {
  assert.deepEqual(validateEnv(validEnv).warnings, []);
});

test('fehlende Pflichtvariablen brechen den Start ab', () => {
  for (const key of ['JWT_SECRET', 'FIREBASE_PROJECT_ID', 'FIREBASE_PRIVATE_KEY', 'FRONTEND_URL', 'SMTP_HOST']) {
    const env = { ...validEnv, [key]: '' };
    assert.throws(() => validateEnv(env), new RegExp(key), `${key} fehlt`);
  }
});

test('kurzes JWT_SECRET: Fehler in Produktion, Warnung in Entwicklung', () => {
  assert.throws(() => validateEnv({ ...validEnv, JWT_SECRET: 'kurz' }), /JWT_SECRET/);
  const { warnings } = validateEnv({ ...validEnv, NODE_ENV: 'development', JWT_SECRET: 'kurz' });
  assert.ok(warnings.some(w => w.includes('JWT_SECRET')));
});

test('ungültige FRONTEND_URL wird erkannt', () => {
  assert.throws(() => validateEnv({ ...validEnv, FRONTEND_URL: 'skillxchange.ch' }), /FRONTEND_URL/);
  assert.throws(() => validateEnv({ ...validEnv, FRONTEND_URL: 'https://skillxchange.ch/' }), /Schrägstrich/);
  assert.doesNotThrow(() => validateEnv({ ...validEnv, FRONTEND_URL: 'https://skillxchange.ch, https://www.skillxchange.ch' }));
});

test('Firebase-Key ohne PEM-Kopf wird erkannt', () => {
  assert.throws(() => validateEnv({ ...validEnv, FIREBASE_PRIVATE_KEY: 'abc' }), /FIREBASE_PRIVATE_KEY/);
});

test('fehlendes TRUST_PROXY in Produktion erzeugt eine Warnung', () => {
  const { TRUST_PROXY, ...env } = validEnv;
  assert.ok(validateEnv(env).warnings.some(w => w.includes('TRUST_PROXY')));
  assert.deepEqual(validateEnv({ ...env, NODE_ENV: 'development' }).warnings, []);
});

test('fehlender Storage-Bucket erzeugt eine Warnung (Bild-Upload deaktiviert)', () => {
  const { FIREBASE_STORAGE_BUCKET, ...env } = validEnv;
  assert.ok(validateEnv(env).warnings.some(w => w.includes('FIREBASE_STORAGE_BUCKET')));
});

test('TRUST_PROXY wird korrekt interpretiert', () => {
  assert.equal(parseTrustProxy(undefined), false);
  assert.equal(parseTrustProxy(''), false);
  assert.equal(parseTrustProxy('false'), false);
  assert.equal(parseTrustProxy('true'), true);
  assert.equal(parseTrustProxy('1'), 1);
  assert.equal(parseTrustProxy('2'), 2);
  assert.equal(parseTrustProxy('loopback'), 'loopback');
});
