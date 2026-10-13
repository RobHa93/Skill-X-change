const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { db, startServer } = require('../test-support/app-harness');
const { createRequestLogger } = require('../src/middleware/request-logger.middleware');

let api;
before(async () => { api = await startServer(); });
after(async () => { await api.close(); });

const req = (...args) => api.request(...args);

test('Health-Check (Lebenszeichen) antwortet ohne Datenbank', async () => {
  const res = await req('GET', '/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
});

test('Readiness-Check prüft die Datenbank', async () => {
  const ok = await req('GET', '/health/ready');
  assert.equal(ok.status, 200);
  assert.equal(ok.body.database, 'ok');

  const original = db.collection;
  db.collection = () => { throw new Error('Firestore nicht erreichbar'); };
  const originalError = console.error;
  console.error = () => {};
  try {
    const down = await req('GET', '/health/ready');
    assert.equal(down.status, 503);
    assert.equal(down.body.database, 'error');
    assert.ok(!JSON.stringify(down.body).includes('Firestore nicht erreichbar'), 'keine internen Details');
  } finally {
    db.collection = original;
    console.error = originalError;
  }
});

test('Zugriffs-Log enthält keine IP-Adresse und keine Query-Parameter', async () => {
  const lines = [];
  const logger = createRequestLogger({ write: line => lines.push(line) });
  const req = { method: 'GET', originalUrl: '/api/listings?search=geheim&canton=AG', ip: '203.0.113.7', headers: { 'user-agent': 'Test' } };
  const listeners = {};
  const res = { statusCode: 200, on: (event, fn) => { listeners[event] = fn; } };
  logger(req, res, () => {});
  listeners.finish();
  assert.equal(lines.length, 1);
  assert.match(lines[0], /^GET \/api\/listings 200 \d+ms$/);
  assert.ok(!lines[0].includes('203.0.113.7'));
  assert.ok(!lines[0].includes('geheim'));
});

test('Health-Checks erscheinen nicht im Zugriffs-Log', async () => {
  const lines = [];
  const logger = createRequestLogger({ write: line => lines.push(line) });
  const listeners = {};
  logger({ method: 'GET', originalUrl: '/api/health/ready' }, { statusCode: 200, on: (e, fn) => { listeners[e] = fn; } }, () => {});
  listeners.finish?.();
  assert.equal(lines.length, 0);
});
