const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { db, startServer, registerUser, createAdmin, VALID_PASSWORD } = require('../test-support/app-harness');

let api;
before(async () => { api = await startServer(); });
after(async () => { await api.close(); });

const req = (...args) => api.request(...args);

const listing = {
  title: 'Velo-Anhänger', description: 'Für zwei Kinder', type: 'rental', category: 'fahrzeuge',
  price: 15, priceType: 'daily', fulfillmentType: 'pickup', availableInCantons: ['AG'],
};

// ─── Passwort ändern ─────────────────────────────────────────────────────────

test('Passwort ändern: falsches aktuelles Passwort → 400 (kein 401, damit niemand ausgeloggt wird)', async () => {
  const { token } = await registerUser(req);
  const res = await req('PATCH', '/users/me/password', { token, body: { currentPassword: 'Falsch123', newPassword: 'NeuesPasswort1' } });
  assert.equal(res.status, 400);
});

test('Passwort ändern: neues Passwort muss die Regeln erfüllen und sich unterscheiden', async () => {
  const { token } = await registerUser(req);
  for (const newPassword of ['kurz1A', 'ohnegrossbuchstaben1', 'OhneZahlXX', VALID_PASSWORD]) {
    const res = await req('PATCH', '/users/me/password', { token, body: { currentPassword: VALID_PASSWORD, newPassword } });
    assert.ok([400, 422].includes(res.status), `${newPassword} sollte abgelehnt werden (war ${res.status})`);
  }
});

test('Passwort ändern: andere Sitzungen enden, aktuelle läuft mit neuem Token weiter', async () => {
  const { token: oldToken, email } = await registerUser(req);
  const res = await req('PATCH', '/users/me/password', {
    token: oldToken, body: { currentPassword: VALID_PASSWORD, newPassword: 'NeuesPasswort1' },
  });
  assert.equal(res.status, 200);
  assert.ok(res.body.token);

  assert.equal((await req('GET', '/users/me', { token: oldToken })).status, 401);
  assert.equal((await req('GET', '/users/me', { token: res.body.token })).status, 200);
  assert.equal((await req('POST', '/auth/login', { body: { email, password: VALID_PASSWORD } })).status, 401);
  assert.equal((await req('POST', '/auth/login', { body: { email, password: 'NeuesPasswort1' } })).status, 200);
});

// ─── Konto löschen ───────────────────────────────────────────────────────────

test('Konto löschen erfordert das Passwort', async () => {
  const { token, user } = await registerUser(req);
  assert.equal((await req('DELETE', '/users/me', { token, body: { password: 'Falsch123' } })).status, 400);
  assert.equal((await req('DELETE', '/users/me', { token, body: {} })).status, 422);
  assert.ok(db._read('users', user.id));
});

test('Konto löschen entfernt Konto, Inserate, erhaltene Anfragen und Tokens', async () => {
  const owner = await registerUser(req);
  const other = await registerUser(req);
  const created = await req('POST', '/listings', { token: owner.token, body: listing });
  const otherListing = await req('POST', '/listings', { token: other.token, body: listing });
  await req('POST', `/listings/${created.body.listing.id}/contact`, {
    body: { senderName: 'Kim', senderEmail: 'kim@example.ch', message: 'Noch frei?' },
  });
  await req('POST', '/auth/forgot-password', { body: { email: owner.email } });

  const res = await req('DELETE', '/users/me', { token: owner.token, body: { password: VALID_PASSWORD } });
  assert.equal(res.status, 200);

  assert.equal(db._read('users', owner.user.id), undefined);
  assert.equal(db._read('listings', created.body.listing.id), undefined);
  const leftovers = async (collection, field) =>
    (await db.collection(collection).where(field, '==', owner.user.id).get()).size;
  assert.equal(await leftovers('contactRequests', 'ownerId'), 0);
  assert.equal(await leftovers('passwordResetTokens', 'userId'), 0);
  assert.equal(await leftovers('emailVerificationTokens', 'userId'), 0);

  assert.equal((await req('GET', `/listings/${created.body.listing.id}`)).status, 404);
  assert.equal((await req('GET', '/users/me', { token: owner.token })).status, 401);
  assert.equal((await req('POST', '/auth/login', { body: { email: owner.email, password: VALID_PASSWORD } })).status, 401);

  // Daten anderer Benutzer bleiben unberührt
  assert.ok(db._read('users', other.user.id));
  assert.ok(db._read('listings', otherListing.body.listing.id));
});

test('Admin-Konten können sich nicht selbst löschen', async () => {
  const admin = await createAdmin(req);
  const res = await req('DELETE', '/users/me', { token: admin.token, body: { password: VALID_PASSWORD } });
  assert.equal(res.status, 400);
  assert.ok(db._read('users', admin.user.id));
});
