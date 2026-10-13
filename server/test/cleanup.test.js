const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { createFakeFirestore } = require('../test-support/fake-firestore');
const { runCleanup, RETENTION } = require('../src/maintenance/cleanup');

const NOW = new Date('2026-10-13T12:00:00.000Z');
const daysAgo = d => new Date(NOW.getTime() - d * 24 * 60 * 60 * 1000).toISOString();

let db;
let deletedImageListings;
const deleteImages = async id => { deletedImageListings.push(id); };

beforeEach(() => {
  db = createFakeFirestore();
  deletedImageListings = [];

  // Tokens
  db._seed('passwordResetTokens', 'r-alt-benutzt', { id: 'r-alt-benutzt', userId: 'u1', used: true, expiresAt: daysAgo(5), createdAt: daysAgo(5) });
  db._seed('passwordResetTokens', 'r-abgelaufen', { id: 'r-abgelaufen', userId: 'u1', used: false, expiresAt: daysAgo(2), createdAt: daysAgo(2) });
  db._seed('passwordResetTokens', 'r-frisch', { id: 'r-frisch', userId: 'u1', used: false, expiresAt: daysAgo(-0.02), createdAt: daysAgo(0) });
  db._seed('emailVerificationTokens', 'v-alt', { id: 'v-alt', userId: 'u1', used: true, expiresAt: daysAgo(10), createdAt: daysAgo(12) });
  db._seed('emailVerificationTokens', 'v-gueltig', { id: 'v-gueltig', userId: 'u2', used: false, expiresAt: daysAgo(-1), createdAt: daysAgo(1) });

  // Kontaktanfragen
  db._seed('contactRequests', 'c-alt', { id: 'c-alt', createdAt: daysAgo(RETENTION.contactRequestsDays + 1) });
  db._seed('contactRequests', 'c-neu', { id: 'c-neu', createdAt: daysAgo(3) });

  // Inserate
  db._seed('listings', 'l-geloescht-alt', { id: 'l-geloescht-alt', ownerId: 'u1', status: 'deleted', updatedAt: daysAgo(40) });
  db._seed('listings', 'l-geloescht-neu', { id: 'l-geloescht-neu', ownerId: 'u1', status: 'deleted', updatedAt: daysAgo(5) });
  db._seed('listings', 'l-aktiv', { id: 'l-aktiv', ownerId: 'u1', status: 'active', updatedAt: daysAgo(400) });

  // Konten
  db._seed('users', 'u1', { id: 'u1', emailVerified: true, createdAt: daysAgo(400) });
  db._seed('users', 'u-alt-unbestaetigt', { id: 'u-alt-unbestaetigt', emailVerified: false, createdAt: daysAgo(45) });
  db._seed('users', 'u-neu-unbestaetigt', { id: 'u-neu-unbestaetigt', emailVerified: false, createdAt: daysAgo(3) });
  db._seed('users', 'u-legacy', { id: 'u-legacy', createdAt: daysAgo(900) }); // ohne Feld = bestätigt
  db._seed('users', 'u-unbestaetigt-mit-inserat', { id: 'u-unbestaetigt-mit-inserat', emailVerified: false, createdAt: daysAgo(60) });
  db._seed('listings', 'l-von-unbestaetigt', { id: 'l-von-unbestaetigt', ownerId: 'u-unbestaetigt-mit-inserat', status: 'inactive', updatedAt: daysAgo(60) });
  db._seed('emailVerificationTokens', 'v-von-alt-unbestaetigt', { id: 'v-von-alt-unbestaetigt', userId: 'u-alt-unbestaetigt', used: false, expiresAt: daysAgo(-1), createdAt: daysAgo(1) });
});

test('Probelauf zählt nur und löscht nichts', async () => {
  const report = await runCleanup(db, { now: NOW, apply: false, deleteImages });
  assert.equal(report.passwordResetTokens, 2);
  assert.equal(report.emailVerificationTokens, 1);
  assert.equal(report.contactRequests, 1);
  assert.equal(report.deletedListings, 1);
  assert.equal(report.unverifiedUsers, 1);
  assert.ok(db._read('contactRequests', 'c-alt'), 'im Probelauf nicht gelöscht');
  assert.ok(db._read('users', 'u-alt-unbestaetigt'));
  assert.deepEqual(deletedImageListings, []);
});

test('mit apply werden genau die abgelaufenen Daten gelöscht', async () => {
  await runCleanup(db, { now: NOW, apply: true, deleteImages });

  assert.equal(db._read('passwordResetTokens', 'r-alt-benutzt'), undefined);
  assert.equal(db._read('passwordResetTokens', 'r-abgelaufen'), undefined);
  assert.ok(db._read('passwordResetTokens', 'r-frisch'), 'gültiger Reset-Link bleibt');
  assert.equal(db._read('emailVerificationTokens', 'v-alt'), undefined);
  assert.ok(db._read('emailVerificationTokens', 'v-gueltig'));

  assert.equal(db._read('contactRequests', 'c-alt'), undefined);
  assert.ok(db._read('contactRequests', 'c-neu'));

  assert.equal(db._read('listings', 'l-geloescht-alt'), undefined);
  assert.ok(db._read('listings', 'l-geloescht-neu'), 'erst nach 30 Tagen endgültig');
  assert.ok(db._read('listings', 'l-aktiv'), 'aktive Inserate werden nie gelöscht, egal wie alt');
  assert.deepEqual(deletedImageListings, ['l-geloescht-alt']);

  assert.equal(db._read('users', 'u-alt-unbestaetigt'), undefined);
  assert.equal(db._read('emailVerificationTokens', 'v-von-alt-unbestaetigt'), undefined, 'Tokens gelöschter Konten weg');
  assert.ok(db._read('users', 'u-neu-unbestaetigt'), 'neue unbestätigte Konten bekommen Zeit');
  assert.ok(db._read('users', 'u-legacy'), 'Altkonten ohne Feld gelten als bestätigt');
  assert.ok(db._read('users', 'u-unbestaetigt-mit-inserat'), 'Konten mit Inseraten werden nicht automatisch gelöscht');
  assert.ok(db._read('users', 'u1'));
});

test('zweiter Lauf findet nichts mehr', async () => {
  await runCleanup(db, { now: NOW, apply: true, deleteImages });
  const second = await runCleanup(db, { now: NOW, apply: false, deleteImages });
  assert.deepEqual(
    [second.passwordResetTokens, second.emailVerificationTokens, second.contactRequests, second.deletedListings, second.unverifiedUsers],
    [0, 0, 0, 0, 0],
  );
});
