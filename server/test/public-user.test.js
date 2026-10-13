const { test } = require('node:test');
const assert = require('node:assert/strict');
const { publicDisplayName } = require('../src/utils/public-user');

test('öffentlicher Name: Vorname + Initial', () => {
  assert.equal(publicDisplayName({ firstName: 'Olga', lastName: 'Owner' }), 'Olga O.');
  assert.equal(publicDisplayName({ firstName: 'Anna', lastName: 'von Arx' }), 'Anna V.');
  assert.equal(publicDisplayName({ displayName: 'Hans Peter Muster' }), 'Hans P.');
  assert.equal(publicDisplayName({ firstName: 'Cher' }), 'Cher');
  assert.equal(publicDisplayName({}), 'Anbieter');
  assert.equal(publicDisplayName(null), 'Anbieter');
});
