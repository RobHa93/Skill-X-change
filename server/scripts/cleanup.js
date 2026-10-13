// Löscht Daten, deren Aufbewahrungsfrist abgelaufen ist (siehe src/maintenance/cleanup.js).
//
//   node scripts/cleanup.js           → Probelauf, zeigt nur Anzahlen
//   node scripts/cleanup.js --apply   → löscht endgültig
//
// Empfehlung: einmal pro Woche oder Monat per Cronjob mit --apply ausführen.
require('dotenv').config();
const { getDb } = require('../src/config/firebase');
const { runCleanup, RETENTION } = require('../src/maintenance/cleanup');
const { deleteListingImageFiles } = require('../src/controllers/image.controller');

const APPLY = process.argv.includes('--apply');

async function main() {
  const report = await runCleanup(getDb(), { apply: APPLY, deleteImages: deleteListingImageFiles });

  console.log(`\nLöschfristen: Tokens +${RETENTION.tokenGraceDays} Tag, Kontaktanfragen ${RETENTION.contactRequestsDays} Tage, `
    + `gelöschte Inserate ${RETENTION.deletedListingsDays} Tage, unbestätigte Konten ${RETENTION.unverifiedUsersDays} Tage\n`);
  console.log(`  Passwort-Reset-Tokens:     ${report.passwordResetTokens}`);
  console.log(`  Bestätigungs-Tokens:       ${report.emailVerificationTokens}`);
  console.log(`  Kontaktanfragen:           ${report.contactRequests}`);
  console.log(`  Gelöschte Inserate:        ${report.deletedListings}`);
  console.log(`  Unbestätigte Konten:       ${report.unverifiedUsers}`);
  console.log(APPLY ? '\nGelöscht.\n' : '\nProbelauf – nichts gelöscht. Mit --apply ausführen, um zu löschen.\n');
}

main().catch(err => {
  console.error('Aufräumen fehlgeschlagen:', err.message);
  process.exit(1);
});
