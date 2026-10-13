const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const {
  db, storedFiles, storageControl, startServer, registerUser, createAdmin, VALID_PASSWORD,
} = require('../test-support/app-harness');
const { detectImageType, hasExifMetadata } = require('../src/utils/images');

let api;
before(async () => { api = await startServer(); });
after(async () => { await api.close(); });

const req = (...args) => api.request(...args);

// Minimale Bilddaten mit gültiger Signatur
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]), Buffer.from('JFIF\0'), Buffer.alloc(64, 1)]);
const JPEG_EXIF = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe1, 0x00, 0x10]), Buffer.from('Exif\0\0'), Buffer.alloc(64, 1)]);
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64, 0)]);
const WEBP = Buffer.concat([Buffer.from('RIFF'), Buffer.from([0x40, 0, 0, 0]), Buffer.from('WEBPVP8 '), Buffer.alloc(64, 0)]);

async function upload(listingId, token, buffer, contentType = 'image/jpeg') {
  const res = await fetch(`${api.base}/listings/${listingId}/images`, {
    method: 'POST',
    headers: { 'Content-Type': contentType, ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: buffer,
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}

const listingData = {
  title: 'Festbank-Garnitur', description: 'Tisch + 2 Bänke', type: 'rental', category: 'fest',
  price: 20, priceType: 'daily', fulfillmentType: 'pickup', availableInCantons: ['BL'],
};

async function ownerWithListing() {
  const owner = await registerUser(req);
  const res = await req('POST', '/listings', { token: owner.token, body: listingData });
  return { owner, listing: res.body.listing };
}

test('Dateityp wird an der Signatur erkannt, EXIF-Metadaten werden gefunden', () => {
  assert.equal(detectImageType(JPEG), 'jpeg');
  assert.equal(detectImageType(PNG), 'png');
  assert.equal(detectImageType(WEBP), 'webp');
  assert.equal(detectImageType(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>')), null);
  assert.equal(hasExifMetadata(JPEG, 'jpeg'), false);
  assert.equal(hasExifMetadata(JPEG_EXIF, 'jpeg'), true);
});

test('Besitzer lädt Bilder hoch, öffentlich sichtbar als Storage-URL', async () => {
  const { owner, listing } = await ownerWithListing();
  const res = await upload(listing.id, owner.token, WEBP, 'image/webp');
  assert.equal(res.status, 201);
  assert.match(res.body.image.url, /^https:\/\/firebasestorage\.googleapis\.com\/v0\/b\/test-bucket\/o\/listings%2F/);

  const stored = [...storedFiles.entries()].find(([key]) => key.startsWith(`listings/${listing.id}/`));
  assert.ok(stored, 'Datei im Bucket erwartet');
  assert.equal(stored[1].options.contentType, 'image/webp');

  const pub = await req('GET', `/listings/${listing.id}`);
  assert.equal(pub.body.listing.images.length, 1);
  assert.deepEqual(Object.keys(pub.body.listing.images[0]).sort(), ['id', 'url']);
});

test('nur der Besitzer darf hochladen', async () => {
  const { listing } = await ownerWithListing();
  const other = await registerUser(req);
  assert.equal((await upload(listing.id, other.token, JPEG)).status, 403);
  assert.equal((await upload(listing.id, null, JPEG)).status, 401);
  assert.equal((await upload('gibt-es-nicht', other.token, JPEG)).status, 404);
});

test('falsche Dateitypen, gefälschte Header und EXIF-Bilder werden abgelehnt', async () => {
  const { owner, listing } = await ownerWithListing();
  // SVG/HTML als image/jpeg getarnt
  assert.equal((await upload(listing.id, owner.token, Buffer.from('<svg onload="alert(1)"></svg>'.padEnd(40)), 'image/jpeg')).status, 415);
  // falscher Content-Type
  assert.equal((await upload(listing.id, owner.token, JPEG, 'application/octet-stream')).status, 415);
  assert.equal((await upload(listing.id, owner.token, JPEG, 'image/gif')).status, 415);
  // EXIF
  const exif = await upload(listing.id, owner.token, JPEG_EXIF);
  assert.equal(exif.status, 422);
  assert.match(exif.body.error, /Metadaten/);
  // zu gross
  const big = Buffer.concat([JPEG, Buffer.alloc(5 * 1024 * 1024)]);
  assert.equal((await upload(listing.id, owner.token, big)).status, 413);
});

test('maximal 5 Bilder pro Inserat', async () => {
  const { owner, listing } = await ownerWithListing();
  for (let i = 0; i < 5; i++) assert.equal((await upload(listing.id, owner.token, PNG, 'image/png')).status, 201);
  assert.equal((await upload(listing.id, owner.token, PNG, 'image/png')).status, 409);
});

test('Bild löschen entfernt Datei und Eintrag', async () => {
  const { owner, listing } = await ownerWithListing();
  const { body } = await upload(listing.id, owner.token, JPEG);
  const other = await registerUser(req);
  assert.equal((await req('DELETE', `/listings/${listing.id}/images/${body.image.id}`, { token: other.token })).status, 403);

  assert.equal((await req('DELETE', `/listings/${listing.id}/images/${body.image.id}`, { token: owner.token })).status, 200);
  assert.equal(db._read('listings', listing.id).images.length, 0);
  assert.ok(![...storedFiles.keys()].some(k => k.includes(body.image.id)));
  assert.equal((await req('DELETE', `/listings/${listing.id}/images/${body.image.id}`, { token: owner.token })).status, 404);
});

test('Inserat löschen (auch durch Admin) entfernt die Bilddateien', async () => {
  const { owner, listing } = await ownerWithListing();
  await upload(listing.id, owner.token, JPEG);
  await req('DELETE', `/listings/${listing.id}`, { token: owner.token });
  assert.ok(![...storedFiles.keys()].some(k => k.startsWith(`listings/${listing.id}/`)));
  assert.deepEqual(db._read('listings', listing.id).images, []);

  const admin = await createAdmin(req);
  const second = await ownerWithListing();
  await upload(second.listing.id, second.owner.token, JPEG);
  await req('PATCH', `/admin/listings/${second.listing.id}`, { token: admin.token, body: { status: 'deleted' } });
  assert.ok(![...storedFiles.keys()].some(k => k.startsWith(`listings/${second.listing.id}/`)));
});

test('Konto löschen entfernt alle Bilddateien des Benutzers', async () => {
  const { owner, listing } = await ownerWithListing();
  await upload(listing.id, owner.token, JPEG);
  await req('DELETE', '/users/me', { token: owner.token, body: { password: VALID_PASSWORD } });
  assert.ok(![...storedFiles.keys()].some(k => k.startsWith(`listings/${listing.id}/`)));
});

test('ohne konfigurierten Bucket ist der Upload deaktiviert (503)', async () => {
  const { owner, listing } = await ownerWithListing();
  storageControl.enabled = false;
  try {
    assert.equal((await upload(listing.id, owner.token, JPEG)).status, 503);
  } finally {
    storageControl.enabled = true;
  }
});

test('Bilder lassen sich nicht über das normale Inserat-Update einschleusen', async () => {
  const { owner, listing } = await ownerWithListing();
  await req('PATCH', `/listings/${listing.id}`, {
    token: owner.token, body: { images: [{ id: 'x', url: 'javascript:alert(1)' }] },
  });
  assert.deepEqual(db._read('listings', listing.id).images ?? [], []);
  // auch Altdaten mit fremden URLs werden öffentlich nicht ausgeliefert
  db._seed('listings', listing.id, { ...db._read('listings', listing.id), images: ['javascript:alert(1)', { id: 'y', url: 'https://evil.example/x.jpg' }] });
  assert.deepEqual((await req('GET', `/listings/${listing.id}`)).body.listing.images, []);
});
