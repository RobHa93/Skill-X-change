const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { db, sentMails, mailControl, startServer, registerUser, createAdmin } = require('../test-support/app-harness');

let api;
before(async () => { api = await startServer(); });
after(async () => { await api.close(); });
beforeEach(() => { sentMails.length = 0; mailControl.failNext = 0; });

const req = (...args) => api.request(...args);

const rental = {
  title: 'Partyzelt 6x3m',
  description: 'Mit Seitenwänden',
  type: 'rental',
  category: 'fest',
  price: 80,
  priceType: 'daily',
  fulfillmentType: 'pickup',
  availableInCantons: ['BS'],
};

async function ownerWithListing(overrides = {}) {
  const owner = await registerUser(req);
  const res = await req('POST', '/listings', { token: owner.token, body: { ...rental, ...overrides } });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  sentMails.length = 0; // Bestätigungs-Mail der Registrierung ignorieren
  return { owner, listing: res.body.listing };
}

const contact = (listingId, body) => req('POST', `/listings/${listingId}/contact`, {
  body: { senderName: 'Kim Interessent', senderEmail: 'kim@example.ch', message: 'Ist das Zelt am 12. frei?', ...body },
});

// ─── Empfänger und Inhalt ────────────────────────────────────────────────────

test('Kontaktanfrage geht an die Konto-E-Mail des Anbieters, Antwort direkt an den Absender', async () => {
  const { owner, listing } = await ownerWithListing();
  const res = await contact(listing.id);
  assert.equal(res.status, 200);
  assert.equal(sentMails.length, 1);
  assert.equal(sentMails[0].to, owner.email);
  assert.equal(sentMails[0].replyTo, 'kim@example.ch');
});

test('eine im Inserat angegebene contactEmail wird ignoriert (kein Versand an fremde Adressen)', async () => {
  const { owner, listing } = await ownerWithListing({ contactEmail: 'opfer@fremd.ch' });
  assert.equal(db._read('listings', listing.id).contactEmail, undefined);

  // auch ältere Inserate mit gespeicherter contactEmail
  db._seed('listings', listing.id, { ...db._read('listings', listing.id), contactEmail: 'opfer@fremd.ch' });
  await contact(listing.id);
  assert.equal(sentMails[0].to, owner.email);
});

test('Benutzereingaben werden in der Mail escaped, nicht verändert gespeichert', async () => {
  const { listing } = await ownerWithListing({ title: 'Zelt <b>gross</b> & stabil' });
  assert.equal(db._read('listings', listing.id).title, 'Zelt <b>gross</b> & stabil');

  await contact(listing.id, { senderName: '<img src=x onerror=alert(1)>', message: 'Hallo <script>alert(1)</script>\nZeile 2' });
  const { html, subject } = sentMails[0];
  assert.ok(!html.includes('<script>'));
  assert.ok(!html.includes('<img'));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(html.includes('Zelt &lt;b&gt;gross&lt;/b&gt; &amp; stabil'));
  assert.ok(html.includes('Zeile 2'));
  assert.ok(subject.includes('Zelt <b>gross</b> & stabil'), 'Betreff ist Klartext');

  const stored = (await db.collection('contactRequests').where('listingId', '==', listing.id).get()).docs[0].data();
  assert.equal(stored.message, 'Hallo <script>alert(1)</script>\nZeile 2');
});

// ─── Missbrauchsschutz ───────────────────────────────────────────────────────

test('ausgefülltes Honeypot-Feld: scheinbarer Erfolg, aber kein Versand und kein Eintrag', async () => {
  const { listing } = await ownerWithListing();
  const res = await contact(listing.id, { website: 'http://spam.example' });
  assert.equal(res.status, 200);
  assert.equal(sentMails.length, 0);
  const stored = await db.collection('contactRequests').where('listingId', '==', listing.id).get();
  assert.equal(stored.size, 0);
});

test('maximal 3 Anfragen pro Absender und Inserat innerhalb von 24 Stunden', async () => {
  const { listing } = await ownerWithListing();
  for (let i = 0; i < 3; i++) assert.equal((await contact(listing.id)).status, 200);
  const blocked = await contact(listing.id);
  assert.equal(blocked.status, 429);
  // anderer Absender ist nicht betroffen
  assert.equal((await contact(listing.id, { senderEmail: 'andere@example.ch' })).status, 200);
});

test('Kontakt zu inaktiven, unbekannten oder gesperrten Anbietern ist nicht möglich', async () => {
  const { owner, listing } = await ownerWithListing();
  await req('PATCH', `/listings/${listing.id}`, { token: owner.token, body: { status: 'inactive' } });
  assert.equal((await contact(listing.id)).status, 404);
  assert.equal((await contact('gibt-es-nicht')).status, 404);

  const second = await ownerWithListing();
  db._seed('users', second.owner.user.id, { ...db._read('users', second.owner.user.id), isBlocked: true });
  assert.equal((await contact(second.listing.id)).status, 404);
  assert.equal(sentMails.length, 0);
});

test('Validierung der Kontaktanfrage', async () => {
  const { listing } = await ownerWithListing();
  assert.equal((await contact(listing.id, { senderEmail: 'keine-mail' })).status, 422);
  assert.equal((await contact(listing.id, { message: '' })).status, 422);
  assert.equal((await contact(listing.id, { message: 'x'.repeat(1001) })).status, 422);
  assert.equal((await contact(listing.id, { senderName: { $ne: '' } })).status, 422);
});

test('Mailversand fehlgeschlagen: klarer Fehler, Anfrage als failed markiert', async () => {
  const { listing } = await ownerWithListing();
  mailControl.failNext = 1;
  const originalError = console.error;
  console.error = () => {};
  try {
    const res = await contact(listing.id);
    assert.equal(res.status, 502);
    assert.match(res.body.error, /nicht zugestellt/);
  } finally {
    console.error = originalError;
  }
  const stored = (await db.collection('contactRequests').where('listingId', '==', listing.id).get()).docs.map(d => d.data());
  assert.equal(stored.length, 1);
  assert.equal(stored[0].status, 'failed');
});

// ─── Gesperrte Anbieter ──────────────────────────────────────────────────────

test('Sperre eines Benutzers versteckt seine Inserate, Entsperren stellt sie wieder her', async () => {
  const admin = await createAdmin(req);
  const { owner, listing } = await ownerWithListing();
  const second = await req('POST', '/listings', { token: owner.token, body: rental });
  const moderated = second.body.listing;
  await req('PATCH', `/admin/listings/${moderated.id}`, { token: admin.token, body: { status: 'suspended' } });

  await req('PATCH', `/admin/users/${owner.user.id}`, { token: admin.token, body: { isBlocked: true } });
  assert.equal((await req('GET', `/listings/${listing.id}`)).status, 404);
  const search = await req('GET', '/listings?canton=BS&limit=50');
  assert.ok(!search.body.listings.some(l => l.id === listing.id));

  await req('PATCH', `/admin/users/${owner.user.id}`, { token: admin.token, body: { isBlocked: false } });
  assert.equal((await req('GET', `/listings/${listing.id}`)).status, 200);
  // ein separat von der Moderation gesperrtes Inserat bleibt gesperrt
  assert.equal(db._read('listings', moderated.id).status, 'suspended');
});

test('Inserate von bereits früher gesperrten Benutzern sind öffentlich nicht abrufbar', async () => {
  const { owner, listing } = await ownerWithListing();
  db._seed('users', owner.user.id, { ...db._read('users', owner.user.id), isBlocked: true });
  assert.equal((await req('GET', `/listings/${listing.id}`)).status, 404);
});

// ─── Passwort-Reset ──────────────────────────────────────────────────────────

test('Passwort-Reset verrät nicht, ob ein Konto existiert – auch nicht bei Mailfehlern', async () => {
  const { email } = await registerUser(req);
  const unknown = await req('POST', '/auth/forgot-password', { body: { email: 'niemand@example.ch' } });

  mailControl.failNext = 1;
  const originalError = console.error;
  console.error = () => {};
  let known;
  try {
    known = await req('POST', '/auth/forgot-password', { body: { email } });
    await new Promise(r => setTimeout(r, 20));
  } finally {
    console.error = originalError;
  }
  assert.equal(unknown.status, 200);
  assert.equal(known.status, 200);
  assert.deepEqual(known.body, unknown.body);
});

test('Reset-Mail escaped den Vornamen', async () => {
  const { email } = await registerUser(req, { firstName: '<b>Max</b>' });
  await req('POST', '/auth/forgot-password', { body: { email } });
  await new Promise(r => setTimeout(r, 20));
  const mail = sentMails.find(m => m.to === email);
  assert.ok(mail.html.includes('&lt;b&gt;Max&lt;/b&gt;'));
  assert.ok(!mail.html.includes('<b>Max</b>'));
});
