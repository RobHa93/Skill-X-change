const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { db, startServer, registerUser, VALID_PASSWORD } = require('../test-support/app-harness');

let api;
before(async () => { api = await startServer(); });
after(async () => { await api.close(); });

const req = (...args) => api.request(...args);

test('Registrierung ohne Telefonnummer funktioniert (Formular sendet leeren String)', async () => {
  const res = await req('POST', '/auth/register', {
    body: { email: 'ohne-tel@example.ch', password: VALID_PASSWORD, firstName: 'A', lastName: 'B', phone: '', businessName: '' },
  });
  assert.equal(res.status, 201);
  assert.equal(res.body.user.role, 'user');
  assert.equal(res.body.user.passwordHash, undefined);
});

test('Registrierung speichert Kanton und Wohnort als Objekt', async () => {
  const res = await req('POST', '/auth/register', {
    body: { email: 'standort@example.ch', password: VALID_PASSWORD, firstName: 'A', lastName: 'B', location: { city: 'Aarau', canton: 'AG' } },
  });
  assert.equal(res.status, 201);
  assert.deepEqual(res.body.user.location, { city: 'Aarau', canton: 'AG' });
  const bad = await req('POST', '/auth/register', {
    body: { email: 'standort2@example.ch', password: VALID_PASSWORD, firstName: 'A', lastName: 'B', location: { canton: 'XX' } },
  });
  assert.equal(bad.status, 422);
});

test('Schweizer Telefonformate werden akzeptiert, Unsinn abgelehnt', async () => {
  for (const phone of ['+41 79 123 45 67', '079 123 45 67', '062 844 12 34', '+41791234567']) {
    const res = await req('POST', '/auth/register', {
      body: { email: `tel-${Math.random()}@example.ch`, password: VALID_PASSWORD, firstName: 'A', lastName: 'B', phone },
    });
    assert.equal(res.status, 201, `Telefon ${phone} sollte gültig sein`);
  }
  const bad = await req('POST', '/auth/register', {
    body: { email: 'tel-bad@example.ch', password: VALID_PASSWORD, firstName: 'A', lastName: 'B', phone: '<script>' },
  });
  assert.equal(bad.status, 422);
});

test('Registrierung lehnt überlange Passwörter ab (bcrypt-Grenze 72 Bytes)', async () => {
  const res = await req('POST', '/auth/register', {
    body: { email: 'lang@example.ch', password: 'A1' + 'x'.repeat(80), firstName: 'A', lastName: 'B' },
  });
  assert.equal(res.status, 422);
});

test('bestehende Tokens im alten Format (mit userType, ohne tv) bleiben gültig', async () => {
  const { user } = await registerUser(req);
  const legacyToken = jwt.sign({ userId: user.id, email: user.email, userType: 'private' }, process.env.JWT_SECRET, { expiresIn: '1h' });
  assert.equal((await req('GET', '/users/me', { token: legacyToken })).status, 200);
});

test('altes Token mit userType=admin gibt keine Admin-Rechte mehr', async () => {
  const { user } = await registerUser(req);
  const forged = jwt.sign({ userId: user.id, email: user.email, userType: 'admin' }, process.env.JWT_SECRET, { expiresIn: '1h' });
  assert.equal((await req('GET', '/admin/users', { token: forged })).status, 403);
});

test('bestehende Benutzer ohne role/tokenVersion können sich einloggen', async () => {
  const passwordHash = await bcrypt.hash(VALID_PASSWORD, 4);
  db._seed('users', 'altbenutzer', {
    id: 'altbenutzer', email: 'alt@example.ch', passwordHash, firstName: 'Alt', lastName: 'Benutzer',
    displayName: 'Alt Benutzer', userType: 'private', isBlocked: false, location: 'Zürich',
  });
  const login = await req('POST', '/auth/login', { body: { email: 'alt@example.ch', password: VALID_PASSWORD } });
  assert.equal(login.status, 200);
  const me = await req('GET', '/auth/me', { token: login.body.token });
  assert.equal(me.status, 200);
  assert.equal(me.body.user.email, 'alt@example.ch');
});

test('Rate-Limit beim Login greift nach 10 Versuchen', async () => {
  process.env.RATE_LIMIT_IN_TESTS = 'true';
  try {
    const statuses = [];
    for (let i = 0; i < 11; i++) {
      statuses.push((await req('POST', '/auth/login', { body: { email: 'niemand@example.ch', password: 'falsch' } })).status);
    }
    assert.deepEqual(statuses.slice(0, 10), Array(10).fill(401));
    assert.equal(statuses[10], 429);
  } finally {
    delete process.env.RATE_LIMIT_IN_TESTS;
  }
});
