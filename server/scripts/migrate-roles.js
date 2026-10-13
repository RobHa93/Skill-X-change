// Einmalige Migration: trennt Berechtigungsrolle (role) vom Kontotyp (userType).
//
//   node scripts/migrate-roles.js           → Probelauf, zeigt nur an, was passieren würde
//   node scripts/migrate-roles.js --apply   → schreibt die Änderungen in Firestore
//
// - userType 'admin'              → role 'admin', userType 'private'
// - Benutzer ohne role            → role 'user'
// - Alle Admin-Konten werden aufgelistet: Bitte prüfen, ob jedes davon wirklich Admin sein soll
//   (vor dem Fix konnte sich jeder Benutzer selbst zum Admin machen).
require('dotenv').config();
const { getDb } = require('../src/config/firebase');

const APPLY = process.argv.includes('--apply');

async function main() {
  const db = getDb();
  const snapshot = await db.collection('users').get();

  const admins = [];
  const changes = [];
  const unknownTypes = [];

  for (const doc of snapshot.docs) {
    const user = doc.data();
    const update = {};

    if (user.userType === 'admin') {
      update.role = 'admin';
      update.userType = 'private';
    } else if (!user.role) {
      update.role = 'user';
    }

    if (user.userType && !['private', 'business', 'admin'].includes(user.userType)) {
      unknownTypes.push(`${user.email} (userType: ${JSON.stringify(user.userType)})`);
    }

    const finalRole = update.role || user.role;
    if (finalRole === 'admin') {
      admins.push(`${user.email}  – registriert ${user.createdAt || '?'}, zuletzt geändert ${user.updatedAt || '?'}`);
    }

    if (Object.keys(update).length > 0) changes.push({ ref: doc.ref, email: user.email, update });
  }

  console.log(`\nBenutzer gesamt: ${snapshot.size}`);
  console.log(`Zu ändern:       ${changes.length}`);
  for (const c of changes.filter(c => c.update.role === 'admin')) {
    console.log(`  Admin migrieren: ${c.email}`);
  }

  console.log(`\nAdmin-Konten nach der Migration (${admins.length}) – bitte prüfen:`);
  admins.forEach(a => console.log(`  • ${a}`));

  if (unknownTypes.length) {
    console.log('\nUnerwartete userType-Werte (manuell prüfen):');
    unknownTypes.forEach(u => console.log(`  • ${u}`));
  }

  if (!APPLY) {
    console.log('\nProbelauf – nichts geschrieben. Mit --apply ausführen, um die Änderungen zu speichern.\n');
    return;
  }

  const now = new Date().toISOString();
  // Firestore-Batches sind auf 500 Operationen begrenzt
  for (let i = 0; i < changes.length; i += 400) {
    const batch = db.batch();
    for (const c of changes.slice(i, i + 400)) batch.update(c.ref, { ...c.update, updatedAt: now });
    await batch.commit();
  }
  console.log(`\n${changes.length} Benutzer aktualisiert.\n`);
}

main().catch(err => {
  console.error('Migration fehlgeschlagen:', err.message);
  process.exit(1);
});
