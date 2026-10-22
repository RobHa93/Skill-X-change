const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { db, startServer, registerUser, createAdmin } = require('../test-support/app-harness');
const { ACTIVE_CANTON_CODES, LISTING_CANTON_CODES } = require('../src/utils/cantons');
const { MAX_LISTINGS_PER_USER } = require('../src/utils/listing-options');

let api;
before(async () => { api = await startServer(); });
after(async () => { await api.close(); });

const req = (...args) => api.request(...args);

const rental = {
  title: 'Bohrmaschine Makita',
  description: 'Schlagbohrmaschine mit Koffer',
  type: 'rental',
  category: 'werkzeug',
  price: 15,
  priceType: 'daily',
  fulfillmentType: 'pickup',
  availableInCantons: ['AG', 'BL'],
  contactEmail: 'anbieter@example.ch',
};

async function createListing(token, overrides = {}) {
  const res = await req('POST', '/listings', { token, body: { ...rental, ...overrides } });
  assert.equal(res.status, 201, `Erstellen fehlgeschlagen: ${JSON.stringify(res.body)}`);
  return res.body.listing;
}

// ─── Erstellen ───────────────────────────────────────────────────────────────

test('Inserat "Nach Absprache" ohne Preis kann erstellt werden', async () => {
  const { token } = await registerUser(req);
  const listing = await createListing(token, { price: null, priceType: 'negotiable' });
  assert.equal(listing.price, null);
});

test('Preis wird als Zahl gespeichert', async () => {
  const { token } = await registerUser(req);
  const listing = await createListing(token, { price: '12.50' });
  assert.equal(listing.price, 12.5);
});

test('status, ownerId und Promotion können beim Erstellen nicht gesetzt werden', async () => {
  const { token, user } = await registerUser(req);
  const listing = await createListing(token, {
    status: 'deleted', ownerId: 'fremd', isPromoted: true, promotedUntil: '2099-01-01', id: 'eigene-id',
  });
  assert.equal(listing.status, 'active');
  assert.equal(listing.ownerId, user.id);
  assert.equal(listing.isPromoted, false);
  assert.notEqual(listing.id, 'eigene-id');
});

test('ungültige Inseratsdaten werden abgelehnt', async () => {
  const { token } = await registerUser(req);
  const invalid = {
    'negativer Preis': { price: -5 },
    'Preis kein Zahlwert': { price: 'gratis' },
    'erfundene Kategorie': { category: 'erfunden' },
    'Kategorie vom falschen Typ': { category: 'elektrik' },
    'deaktivierter Kanton': { availableInCantons: ['GE'] },
    'leere Kantonsliste': { availableInCantons: [] },
    'Abwicklung passt nicht zum Typ': { fulfillmentType: 'onsite' },
    'Preistyp passt nicht zum Typ': { priceType: 'hourly' },
    'Titel als Objekt': { title: { $ne: '' } },
    'Titel zu lang': { title: 'x'.repeat(101) },
    'leere Beschreibung': { description: '   ' },
  };
  for (const [name, overrides] of Object.entries(invalid)) {
    const res = await req('POST', '/listings', { token, body: { ...rental, ...overrides } });
    assert.equal(res.status, 422, `${name} sollte abgelehnt werden (war ${res.status})`);
  }
});

test('aktiver Kanton ausserhalb der Inserate-Kantone wird beim Erstellen abgelehnt', async t => {
  const outside = ACTIVE_CANTON_CODES.find(code => !LISTING_CANTON_CODES.includes(code));
  if (!outside) return t.skip('Inserate sind in allen aktiven Kantonen erlaubt');
  const { token } = await registerUser(req);
  const res = await req('POST', '/listings', { token, body: { ...rental, availableInCantons: [LISTING_CANTON_CODES[0], outside] } });
  assert.equal(res.status, 422);
});

// ─── Obergrenze pro Benutzer ─────────────────────────────────────────────────

async function createUpToLimit(token) {
  const created = [];
  for (let i = 0; i < MAX_LISTINGS_PER_USER; i++) created.push(await createListing(token, { title: `Inserat ${i + 1}` }));
  return created;
}

test('über der Obergrenze wird kein weiteres Inserat angelegt', async () => {
  const { token } = await registerUser(req);
  await createUpToLimit(token);

  const res = await req('POST', '/listings', { token, body: rental });
  assert.equal(res.status, 409);
  assert.equal(res.body.code, 'LISTING_LIMIT_REACHED');
});

test('inaktive und gesperrte Inserate zählen zur Obergrenze', async () => {
  const { token } = await registerUser(req);
  const admin = await createAdmin(req);
  const [first, second] = await createUpToLimit(token);
  await req('PATCH', `/listings/${first.id}`, { token, body: { status: 'inactive' } });
  await req('PATCH', `/admin/listings/${second.id}`, { token: admin.token, body: { status: 'suspended' } });

  const res = await req('POST', '/listings', { token, body: rental });
  assert.equal(res.status, 409);
});

test('gelöschte Inserate geben einen Platz unter der Obergrenze frei', async () => {
  const { token } = await registerUser(req);
  const [first] = await createUpToLimit(token);
  await req('DELETE', `/listings/${first.id}`, { token });

  const res = await req('POST', '/listings', { token, body: rental });
  assert.equal(res.status, 201);
});

test('Admins sind von der Obergrenze ausgenommen', async () => {
  const admin = await createAdmin(req);
  await createUpToLimit(admin.token);

  const res = await req('POST', '/listings', { token: admin.token, body: rental });
  assert.equal(res.status, 201);
});

test('Dienstleistung mit passenden Werten wird akzeptiert', async () => {
  const { token } = await registerUser(req);
  const listing = await createListing(token, {
    type: 'service', category: 'elektrik', priceType: 'hourly', fulfillmentType: 'onsite', price: 80,
  });
  assert.equal(listing.type, 'service');
});

// ─── Ändern ──────────────────────────────────────────────────────────────────

test('beim Ändern wird die Kombination aus Typ, Kategorie und Abwicklung geprüft', async () => {
  const { token } = await registerUser(req);
  const listing = await createListing(token);

  // Typwechsel ohne passende Kategorie/Abwicklung → abgelehnt
  assert.equal((await req('PATCH', `/listings/${listing.id}`, { token, body: { type: 'service' } })).status, 422);
  assert.equal((await req('PATCH', `/listings/${listing.id}`, { token, body: { fulfillmentType: 'remote' } })).status, 422);

  const ok = await req('PATCH', `/listings/${listing.id}`, {
    token,
    body: { type: 'service', category: 'nachhilfe', priceType: 'hourly', fulfillmentType: 'remote' },
  });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.listing.category, 'nachhilfe');
});

test('Besitzer kann Status nur auf aktiv/inaktiv setzen', async () => {
  const { token } = await registerUser(req);
  const listing = await createListing(token);
  for (const status of ['deleted', 'suspended', 'irgendwas']) {
    assert.equal((await req('PATCH', `/listings/${listing.id}`, { token, body: { status } })).status, 422);
  }
  const res = await req('PATCH', `/listings/${listing.id}`, { token, body: { status: 'inactive' } });
  assert.equal(res.status, 200);
  assert.equal(res.body.listing.status, 'inactive');
});

test('fremde Benutzer können ein Inserat weder ändern noch löschen', async () => {
  const owner = await registerUser(req);
  const other = await registerUser(req);
  const listing = await createListing(owner.token);
  assert.equal((await req('PATCH', `/listings/${listing.id}`, { token: other.token, body: { title: 'Gekapert' } })).status, 403);
  assert.equal((await req('DELETE', `/listings/${listing.id}`, { token: other.token })).status, 403);
  assert.equal(db._read('listings', listing.id).title, rental.title);
});

test('ältere Inserate ohne fulfillmentType lassen sich weiter (de)aktivieren und bearbeiten', async () => {
  const { token, user } = await registerUser(req);
  db._seed('listings', 'alt-inserat', {
    id: 'alt-inserat', ownerId: user.id, title: 'Alt', description: 'Altes Inserat', type: 'rental',
    category: 'werkzeug', price: '20', priceType: 'daily', location: 'Aarau', contactEmail: 'a@b.ch',
    status: 'active', isPromoted: false, createdAt: '2026-06-01T00:00:00.000Z',
  });
  assert.equal((await req('PATCH', '/listings/alt-inserat', { token, body: { status: 'inactive' } })).status, 200);
  assert.equal((await req('PATCH', '/listings/alt-inserat', { token, body: { title: 'Neu' } })).status, 200);
  // Sobald abhängige Felder geändert werden, muss die Kombination stimmen
  assert.equal((await req('PATCH', '/listings/alt-inserat', { token, body: { category: 'garten' } })).status, 422);
  assert.equal((await req('PATCH', '/listings/alt-inserat', { token, body: { category: 'garten', fulfillmentType: 'pickup' } })).status, 200);
});

// ─── Moderation ──────────────────────────────────────────────────────────────

test('vom Admin gesperrtes Inserat kann der Besitzer nicht wieder aktivieren', async () => {
  const admin = await createAdmin(req);
  const owner = await registerUser(req);
  const listing = await createListing(owner.token);

  assert.equal((await req('PATCH', `/admin/listings/${listing.id}`, { token: admin.token, body: { status: 'suspended' } })).status, 200);

  const reactivate = await req('PATCH', `/listings/${listing.id}`, { token: owner.token, body: { status: 'active' } });
  assert.equal(reactivate.status, 403);
  assert.equal(db._read('listings', listing.id).status, 'suspended');

  // Inhalt korrigieren bleibt möglich, Status bleibt gesperrt
  const edit = await req('PATCH', `/listings/${listing.id}`, { token: owner.token, body: { title: 'Korrigierter Titel' } });
  assert.equal(edit.status, 200);
  assert.equal(edit.body.listing.status, 'suspended');

  // Admin kann wieder freigeben
  assert.equal((await req('PATCH', `/admin/listings/${listing.id}`, { token: admin.token, body: { status: 'active' } })).status, 200);
  assert.equal(db._read('listings', listing.id).status, 'active');
});

test('Admin-Endpunkte für Inserate validieren und liefern 404', async () => {
  const admin = await createAdmin(req);
  const owner = await registerUser(req);
  const listing = await createListing(owner.token);

  assert.equal((await req('PATCH', `/admin/listings/${listing.id}`, { token: admin.token, body: { status: 'kaputt' } })).status, 422);
  assert.equal((await req('PATCH', `/admin/listings/${listing.id}`, { token: admin.token, body: { ownerId: 'x', title: 'y' } })).status, 200);
  assert.equal(db._read('listings', listing.id).ownerId, owner.user.id);
  assert.equal(db._read('listings', listing.id).title, rental.title);

  assert.equal((await req('PATCH', '/admin/listings/gibt-es-nicht', { token: admin.token, body: { status: 'active' } })).status, 404);
  assert.equal((await req('PATCH', '/admin/listings/gibt-es-nicht/promote', { token: admin.token, body: {} })).status, 404);
  assert.equal((await req('PATCH', `/admin/listings/${listing.id}/promote`, { token: admin.token, body: { promotedUntil: 'morgen' } })).status, 422);
  assert.equal((await req('PATCH', `/admin/listings/${listing.id}/promote`, { token: admin.token, body: { promotionPrice: -1 } })).status, 422);
});

// ─── Öffentliche Sichtbarkeit ────────────────────────────────────────────────

test('nur aktive Inserate sind öffentlich abrufbar', async () => {
  const admin = await createAdmin(req);
  const { token } = await registerUser(req);
  const inactive = await createListing(token);
  const suspended = await createListing(token);
  const deleted = await createListing(token);

  await req('PATCH', `/listings/${inactive.id}`, { token, body: { status: 'inactive' } });
  await req('PATCH', `/admin/listings/${suspended.id}`, { token: admin.token, body: { status: 'suspended' } });
  await req('DELETE', `/listings/${deleted.id}`, { token });

  for (const l of [inactive, suspended, deleted]) {
    assert.equal((await req('GET', `/listings/${l.id}`)).status, 404);
  }
  const list = await req('GET', '/listings?limit=50');
  const ids = list.body.listings.map(l => l.id);
  for (const l of [inactive, suspended, deleted]) assert.ok(!ids.includes(l.id));
});

test('öffentliche Antworten enthalten keine Kontakt-E-Mail und keine internen Felder', async () => {
  const { token } = await registerUser(req);
  const listing = await createListing(token, { contactPhone: '079 123 45 67' });

  const detail = await req('GET', `/listings/${listing.id}`);
  assert.equal(detail.status, 200);
  assert.equal(detail.body.listing.contactEmail, undefined);
  assert.equal(detail.body.listing.promotionPrice, undefined);
  assert.equal(detail.body.listing.promotionType, undefined);
  assert.equal(detail.body.listing.contactPhone, '079 123 45 67');
  assert.equal(detail.body.listing.owner.email, undefined);
  // Öffentlicher Name nur "Vorname N." (registerUser legt "Test User" an)
  assert.equal(detail.body.listing.owner.displayName, 'Test U.');
  assert.ok(!JSON.stringify(detail.body).includes('"User"'));
  assert.equal(detail.body.listing.owner.lastName, undefined);

  const list = await req('GET', '/listings?limit=50');
  for (const l of list.body.listings) {
    assert.equal(l.contactEmail, undefined);
    assert.equal(l.promotionPrice, undefined);
  }
});

test('Besitzer und Admin sehen eigene nicht-öffentliche Inserate über /users/me/listings/:id', async () => {
  const admin = await createAdmin(req);
  const owner = await registerUser(req);
  const other = await registerUser(req);
  const listing = await createListing(owner.token);
  await req('PATCH', `/listings/${listing.id}`, { token: owner.token, body: { status: 'inactive' } });

  const own = await req('GET', `/users/me/listings/${listing.id}`, { token: owner.token });
  assert.equal(own.status, 200);
  assert.equal(own.body.listing.status, 'inactive');

  assert.equal((await req('GET', `/users/me/listings/${listing.id}`, { token: other.token })).status, 404);
  assert.equal((await req('GET', `/users/me/listings/${listing.id}`, { token: admin.token })).status, 200);
  assert.equal((await req('GET', '/users/me/listings/gibt-es-nicht', { token: owner.token })).status, 404);
});

test('abgelaufener Boost zählt öffentlich nicht mehr als Empfehlung', async () => {
  const { token } = await registerUser(req);
  const expired = await createListing(token, { title: 'Abgelaufen' });
  const normal = await createListing(token, { title: 'Normal' });
  db._seed('listings', expired.id, { ...db._read('listings', expired.id), isPromoted: true, promotedUntil: '2020-01-01T00:00:00.000Z', createdAt: '2020-01-01T00:00:00.000Z' });

  const detail = await req('GET', `/listings/${expired.id}`);
  assert.equal(detail.body.listing.isPromoted, false);

  const list = await req('GET', '/listings?limit=50');
  const ids = list.body.listings.map(l => l.id);
  assert.ok(ids.indexOf(normal.id) < ids.indexOf(expired.id), 'abgelaufener Boost darf nicht vorne stehen');
});
