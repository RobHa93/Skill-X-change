// Stellt sicher, dass die Auswahllisten im Frontend und die erlaubten Werte im Server übereinstimmen.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { pathToFileURL } = require('url');
const serverOptions = require('../src/utils/listing-options');
const serverCantons = require('../src/utils/cantons');

const clientUtils = path.join(__dirname, '..', '..', 'client', 'src', 'utils');

test('Kategorien, Preistypen und Abwicklungsarten sind im Frontend und Server gleich', async () => {
  const client = await import(pathToFileURL(path.join(clientUtils, 'helpers.js')));
  const pairs = [
    ['LISTING_CATEGORIES', serverOptions.CATEGORIES],
    ['PRICE_TYPES', serverOptions.PRICE_TYPES],
    ['FULFILLMENT_TYPES', serverOptions.FULFILLMENT_TYPES],
  ];
  for (const [clientName, serverValues] of pairs) {
    for (const type of serverOptions.LISTING_TYPES) {
      assert.deepEqual(client[clientName][type].map(o => o.value), serverValues[type], `${clientName}.${type}`);
    }
  }
});

test('aktive Kantone sind im Frontend und Server gleich', async () => {
  const client = await import(pathToFileURL(path.join(clientUtils, 'cantons.js')));
  assert.deepEqual(client.ACTIVE_CANTONS.map(c => c.code).sort(), [...serverCantons.ACTIVE_CANTON_CODES].sort());
});

test('Obergrenze für Inserate pro Benutzer ist im Frontend und Server gleich', async () => {
  const client = await import(pathToFileURL(path.join(clientUtils, 'helpers.js')));
  assert.equal(client.MAX_LISTINGS_PER_USER, serverOptions.MAX_LISTINGS_PER_USER);
});

test('Kantone für Inserate sind im Frontend und Server gleich', async () => {
  const client = await import(pathToFileURL(path.join(clientUtils, 'cantons.js')));
  assert.deepEqual(client.LISTING_CANTONS.map(c => c.code).sort(), [...serverCantons.LISTING_CANTON_CODES].sort());
});
