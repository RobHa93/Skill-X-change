const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { db, sentMails, startServer, VALID_PASSWORD } = require('../test-support/app-harness');

let api;
before(async () => { api = await startServer(); });
after(async () => { await api.close(); });
beforeEach(() => { sentMails.length = 0; });

const req = (...args) => api.request(...args);

const listing = {
  title: 'Leiter 3-teilig', description: 'Alu-Leiter', type: 'rental', category: 'werkzeug',
  price: 10, priceType: 'daily', fulfillmentType: 'pickup', availableInCantons: ['BS'],
};

function linkFromMail(email) {
  const mail = [...sentMails].reverse().find(m => m.to === email);
  return mail?.html.match(/verify-email\/([a-f0-9]{64})/)?.[1];
}

// Registrierung über die echte API → { token (JWT), user, email, verifyLink }
async function registerUnverified(email = `neu-${Math.random().toString(36).slice(2)}@example.ch`) {
  const res = await req('POST', '/auth/register', {
    body: { email, password: VALID_PASSWORD, firstName: 'Nina', lastName: 'Neu', location: { canton: 'BS' } },
  });
  assert.equal(res.status, 201);
  return { ...res.body, email, verifyLink: linkFromMail(email) };
}

test('Registrierung: Konto ist unbestätigt, Bestätigungs-Mail wird versendet', async () => {
  const { user, verifyLink } = await registerUnverified();
  assert.equal(user.emailVerified, false);
  assert.ok(verifyLink, 'Bestätigungslink in der Mail erwartet');
});

test('unbestätigtes Konto kann kein Inserat veröffentlichen, nach Bestätigung schon', async () => {
  const reg = await registerUnverified();
  const blocked = await req('POST', '/listings', { token: reg.token, body: listing });
  assert.equal(blocked.status, 403);
  assert.equal(blocked.body.code, 'EMAIL_NOT_VERIFIED');

  const ok = await req('POST', '/auth/verify-email', { body: { token: reg.verifyLink } });
  assert.equal(ok.status, 200);
  assert.equal(db._read('users', reg.user.id).emailVerified, true);

  const me = await req('GET', '/auth/me', { token: reg.token });
  assert.equal(me.body.user.emailVerified, true);
  assert.equal((await req('POST', '/listings', { token: reg.token, body: listing })).status, 201);
});

test('Bestätigungslink ist nur einmal gültig, falsche Links werden abgelehnt', async () => {
  const reg = await registerUnverified();
  assert.equal((await req('POST', '/auth/verify-email', { body: { token: reg.verifyLink } })).status, 200);
  assert.equal((await req('POST', '/auth/verify-email', { body: { token: reg.verifyLink } })).status, 400);
  assert.equal((await req('POST', '/auth/verify-email', { body: { token: 'a'.repeat(64) } })).status, 400);
  assert.equal((await req('POST', '/auth/verify-email', { body: { token: reg.token } })).status, 422, 'JWT ist kein Bestätigungslink');
  assert.equal((await req('POST', '/auth/verify-email', { body: {} })).status, 422);
});

test('abgelaufener Bestätigungslink wird abgelehnt', async () => {
  const reg = await registerUnverified();
  const snapshot = await db.collection('emailVerificationTokens').where('userId', '==', reg.user.id).get();
  const doc = snapshot.docs[0];
  db._seed('emailVerificationTokens', doc.id, { ...doc.data(), expiresAt: '2020-01-01T00:00:00.000Z' });
  const res = await req('POST', '/auth/verify-email', { body: { token: reg.verifyLink } });
  assert.equal(res.status, 400);
  assert.match(res.body.error, /abgelaufen/);
});

test('Bestätigungs-Mail erneut senden: neuer Link, alter wird ungültig', async () => {
  const reg = await registerUnverified();

  const resend = await req('POST', '/auth/resend-verification', { token: reg.token });
  assert.equal(resend.status, 200);
  const newLink = linkFromMail(reg.email);
  assert.notEqual(newLink, reg.verifyLink);

  assert.equal((await req('POST', '/auth/verify-email', { body: { token: reg.verifyLink } })).status, 400);
  assert.equal((await req('POST', '/auth/verify-email', { body: { token: newLink } })).status, 200);

  // bereits bestätigt → kein weiterer Versand
  assert.equal((await req('POST', '/auth/resend-verification', { token: reg.token })).status, 400);
  assert.equal((await req('POST', '/auth/resend-verification')).status, 401);
});

test('bestehende Konten ohne emailVerified-Feld gelten als bestätigt', async () => {
  const reg = await registerUnverified();
  const stored = db._read('users', reg.user.id);
  delete stored.emailVerified;
  db._seed('users', reg.user.id, stored);
  assert.equal((await req('POST', '/listings', { token: reg.token, body: listing })).status, 201);
});
