const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { db, sentMails, startServer, registerUser, createAdmin, VALID_PASSWORD } = require('../test-support/app-harness');

let api;
before(async () => { api = await startServer(); });
after(async () => { await api.close(); });

const req = (...args) => api.request(...args);

// ─── Rechteausweitung ────────────────────────────────────────────────────────

test('normaler Benutzer hat keinen Zugriff auf Admin-Endpunkte', async () => {
  const { token } = await registerUser(req);
  assert.equal((await req('GET', '/admin/users', { token })).status, 403);
});

test('Benutzer kann sich über PATCH /users/me nicht zum Admin machen (userType)', async () => {
  const { token, email, user } = await registerUser(req);
  const res = await req('PATCH', '/users/me', { token, body: { userType: 'admin' } });
  assert.equal(res.status, 422);
  assert.equal(db._read('users', user.id).userType, 'private');

  const relogin = await req('POST', '/auth/login', { body: { email, password: VALID_PASSWORD } });
  assert.equal((await req('GET', '/admin/users', { token: relogin.body.token })).status, 403);
});

test('Benutzer kann role nicht über Profil oder Registrierung setzen', async () => {
  const { token, user } = await registerUser(req, { role: 'admin' });
  assert.notEqual(db._read('users', user.id).role, 'admin');

  await req('PATCH', '/users/me', { token, body: { role: 'admin', isBlocked: false, tokenVersion: 99 } });
  const stored = db._read('users', user.id);
  assert.notEqual(stored.role, 'admin');
  assert.notEqual(stored.tokenVersion, 99);
  assert.equal((await req('GET', '/admin/users', { token })).status, 403);
});

test('Kontotyp privat ↔ gewerblich bleibt änderbar', async () => {
  const { token, user } = await registerUser(req);
  const res = await req('PATCH', '/users/me', { token, body: { userType: 'business', businessName: 'Muster GmbH' } });
  assert.equal(res.status, 200);
  assert.equal(db._read('users', user.id).userType, 'business');
});

test('Profil-Update validiert Typen und Längen', async () => {
  const { token } = await registerUser(req);
  assert.equal((await req('PATCH', '/users/me', { token, body: { firstName: 'x'.repeat(51) } })).status, 422);
  assert.equal((await req('PATCH', '/users/me', { token, body: { firstName: { $gt: '' } } })).status, 422);
  assert.equal((await req('PATCH', '/users/me', { token, body: { firstName: '' } })).status, 422);
});

// ─── Admin-Rollen ────────────────────────────────────────────────────────────

test('Admin mit role=admin hat Zugriff', async () => {
  const { token } = await createAdmin(req);
  assert.equal((await req('GET', '/admin/users', { token })).status, 200);
});

test('Legacy-Admin (userType=admin, noch nicht migriert) hat weiterhin Zugriff', async () => {
  const { token } = await createAdmin(req, { legacy: true });
  assert.equal((await req('GET', '/admin/users', { token })).status, 200);
});

test('entzogene Admin-Rechte greifen sofort, auch mit altem Token', async () => {
  const { token, user } = await createAdmin(req);
  db._seed('users', user.id, { ...db._read('users', user.id), role: 'user' });
  assert.equal((await req('GET', '/admin/users', { token })).status, 403);
});

test('Admin kann userType nicht auf admin setzen und sich nicht selbst sperren', async () => {
  const admin = await createAdmin(req);
  const victim = await registerUser(req);
  assert.equal((await req('PATCH', `/admin/users/${victim.user.id}`, { token: admin.token, body: { userType: 'admin' } })).status, 422);
  assert.equal((await req('PATCH', `/admin/users/${admin.user.id}`, { token: admin.token, body: { isBlocked: true } })).status, 400);
  assert.equal((await req('PATCH', `/admin/users/${admin.user.id}/block`, { token: admin.token })).status, 400);
});

test('Admin-Update auf nicht existierenden Benutzer liefert 404 statt 500', async () => {
  const { token } = await createAdmin(req);
  assert.equal((await req('PATCH', '/admin/users/gibt-es-nicht', { token, body: { isBlocked: true } })).status, 404);
  assert.equal((await req('PATCH', '/admin/users/gibt-es-nicht/block', { token })).status, 404);
});

// ─── Gesperrte und gelöschte Konten ──────────────────────────────────────────

test('gesperrter Benutzer verliert sofort Zugriff, auch mit gültigem Token', async () => {
  const admin = await createAdmin(req);
  const { token, user } = await registerUser(req);
  assert.equal((await req('GET', '/users/me', { token })).status, 200);

  assert.equal((await req('PATCH', `/admin/users/${user.id}`, { token: admin.token, body: { isBlocked: true } })).status, 200);

  const me = await req('GET', '/users/me', { token });
  assert.equal(me.status, 401);
  assert.equal(me.body.code, 'ACCOUNT_BLOCKED');
  assert.equal((await req('GET', '/auth/me', { token })).status, 401);
});

test('Token eines gelöschten Benutzers wird abgelehnt', async () => {
  const { token, user } = await registerUser(req);
  db._seed('users', user.id, undefined);
  assert.equal((await req('GET', '/users/me', { token })).status, 401);
});

test('ungültige und fehlende Tokens werden abgelehnt', async () => {
  assert.equal((await req('GET', '/users/me')).status, 401);
  assert.equal((await req('GET', '/users/me', { token: 'kaputt' })).status, 401);
});

// ─── Passwort-Reset beendet alte Sitzungen ───────────────────────────────────

test('Passwort-Reset macht bestehende Tokens ungültig', async () => {
  const { token, email } = await registerUser(req);
  sentMails.length = 0;
  assert.equal((await req('POST', '/auth/forgot-password', { body: { email } })).status, 200);
  const resetToken = sentMails[0].html.match(/reset-password\/([a-f0-9]{64})/)[1];

  const newPassword = 'NeuesPasswort9';
  assert.equal((await req('POST', '/auth/reset-password', { body: { token: resetToken, password: newPassword } })).status, 200);

  assert.equal((await req('GET', '/users/me', { token })).status, 401);
  const relogin = await req('POST', '/auth/login', { body: { email, password: newPassword } });
  assert.equal(relogin.status, 200);
  assert.equal((await req('GET', '/users/me', { token: relogin.body.token })).status, 200);

  // Reset-Link ist nur einmal gültig
  assert.equal((await req('POST', '/auth/reset-password', { body: { token: resetToken, password: 'Nochmal123' } })).status, 400);
});

test('JWT enthält keine Rolle mehr (Rolle kommt aus der DB)', async () => {
  const { token } = await registerUser(req);
  const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString());
  assert.equal(payload.userType, undefined);
  assert.equal(payload.role, undefined);
  assert.ok(payload.userId);
});
