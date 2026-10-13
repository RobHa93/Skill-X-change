const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { db, startServer, registerUser, createAdmin } = require('../test-support/app-harness');

let api;
before(async () => { api = await startServer(); });
after(async () => { await api.close(); });

const req = (...args) => api.request(...args);

async function seedListing(id, overrides = {}) {
  db._seed('listings', id, {
    id, ownerId: 'seed-owner', title: `Inserat ${id}`, description: 'Beschreibung', type: 'rental',
    category: 'werkzeug', price: 10, priceType: 'daily', fulfillmentType: 'pickup',
    availableInCantons: ['AG'], status: 'active', isPromoted: false,
    createdAt: new Date(Date.now() - Number(id.replace(/\D/g, '') || 0) * 1000).toISOString(),
    ...overrides,
  });
}

// ─── Suchparameter ───────────────────────────────────────────────────────────

test('ungültige Suchparameter liefern 422 statt 500 oder leerer Seite', async () => {
  const invalid = [
    'search=a&search=b',
    'page=abc',
    'page=0',
    'limit=1000',
    'sort=hack',
    'type=boot',
    'category=%3Cscript%3E',
    'canton=XX',
    'fulfillmentType=teleport',
    'minPrice=-1',
    'maxPrice=gratis',
    `search=${'x'.repeat(101)}`,
  ];
  for (const query of invalid) {
    const res = await req('GET', `/listings?${query}`);
    assert.equal(res.status, 422, `?${query} sollte 422 liefern (war ${res.status})`);
    assert.equal(typeof res.body.error, 'string');
  }
});

test('gültige Suchparameter filtern und paginieren korrekt', async () => {
  for (let i = 1; i <= 25; i++) await seedListing(`p${i}`, { availableInCantons: ['ZG'], price: i });
  await seedListing('p-other', { availableInCantons: ['BE'], price: 5 });

  const page1 = await req('GET', '/listings?canton=ZG&limit=20&page=1');
  assert.equal(page1.status, 200);
  assert.equal(page1.body.total, 25);
  assert.equal(page1.body.listings.length, 20);

  const page2 = await req('GET', '/listings?canton=ZG&limit=20&page=2');
  assert.equal(page2.body.listings.length, 5);
  assert.equal(page2.body.page, 2);

  const range = await req('GET', '/listings?canton=ZG&minPrice=10&maxPrice=12&sort=priceAsc');
  assert.deepEqual(range.body.listings.map(l => l.price), [10, 11, 12]);

  const search = await req('GET', `/listings?search=${encodeURIComponent('inserat p2')}&canton=ZG`);
  assert.ok(search.body.listings.every(l => l.title.toLowerCase().includes('inserat p2')));
});

test('Preisfilter schliesst Inserate "Nach Absprache" nicht fälschlich ein', async () => {
  await seedListing('np1', { availableInCantons: ['UR'], price: null, priceType: 'negotiable' });
  await seedListing('np2', { availableInCantons: ['UR'], price: 50 });
  const res = await req('GET', '/listings?canton=UR&maxPrice=100');
  assert.deepEqual(res.body.listings.map(l => l.id), ['np2']);
});

test('Admin-Listen: Suche und Paginierung', async () => {
  const { token } = await createAdmin(req);
  await registerUser(req, { email: 'suche.treffer@example.ch', firstName: 'Zora', lastName: 'Zebra' });
  const byMail = await req('GET', '/admin/users?search=suche.treffer', { token });
  assert.deepEqual(byMail.body.users.map(u => u.email), ['suche.treffer@example.ch']);
  const byName = await req('GET', '/admin/users?search=zora', { token });
  assert.equal(byName.body.total, 1);
  assert.equal(byName.body.users[0].passwordHash, undefined);

  for (let i = 1; i <= 3; i++) await seedListing(`adm${i}`, { title: `Moderation Testinserat ${i}` });
  const listings = await req('GET', '/admin/listings?search=moderation%20test&limit=2&page=2', { token });
  assert.equal(listings.body.total, 3);
  assert.equal(listings.body.listings.length, 1);
});

test('Admin-Listen validieren page/limit/status', async () => {
  const { token } = await createAdmin(req);
  assert.equal((await req('GET', '/admin/users?page=abc', { token })).status, 422);
  assert.equal((await req('GET', '/admin/users?limit=5000', { token })).status, 422);
  assert.equal((await req('GET', '/admin/listings?status=kaputt', { token })).status, 422);
  const ok = await req('GET', '/admin/listings?status=active&page=1&limit=10', { token });
  assert.equal(ok.status, 200);
  assert.ok(ok.body.listings.every(l => l.status === 'active'));
});

// ─── Fehlerbehandlung ────────────────────────────────────────────────────────

test('kaputtes JSON liefert 400 mit verständlicher Meldung', async () => {
  const res = await fetch(`${api.base}/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"email": ',
  });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(body.error, 'Ungültige Anfrage (fehlerhaftes JSON).');
});

test('zu grosse Anfragen werden mit 413 abgelehnt', async () => {
  const { token } = await registerUser(req);
  const res = await req('PATCH', '/users/me', { token, body: { firstName: 'x'.repeat(200 * 1024) } });
  assert.equal(res.status, 413);
  assert.equal(res.body.error, 'Anfrage ist zu gross.');
});

test('unbekannte Route liefert 404 als JSON', async () => {
  const res = await req('GET', '/gibt-es-nicht');
  assert.equal(res.status, 404);
  assert.equal(typeof res.body.error, 'string');
});

test('interne Fehler verraten keine Details, liefern aber eine Fehler-ID', async () => {
  const original = db.collection;
  db.collection = () => { throw new Error('geheime interne Details: Firestore-Pfad xyz'); };
  const errors = [];
  const originalConsoleError = console.error;
  console.error = (...args) => errors.push(args.join(' '));
  try {
    const res = await req('GET', '/listings');
    assert.equal(res.status, 500);
    assert.equal(res.body.error, 'Ein interner Fehler ist aufgetreten.');
    assert.match(res.body.errorId, /^[a-f0-9]{8}$/);
    assert.ok(!JSON.stringify(res.body).includes('geheime'));
    // Server-Log enthält Fehler-ID, Route und Ursache
    const logLine = errors.join('\n');
    assert.ok(logLine.includes(res.body.errorId));
    assert.ok(logLine.includes('GET /api/listings'));
    assert.ok(logLine.includes('geheime interne Details'));
  } finally {
    db.collection = original;
    console.error = originalConsoleError;
  }
});

test('Health-Check antwortet', async () => {
  const res = await req('GET', '/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
});
