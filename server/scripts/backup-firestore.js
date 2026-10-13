// Exportiert alle Firestore-Collections in eine lokale JSON-Datei (nur lesend).
//
//   node scripts/backup-firestore.js            → backups/firestore-JJJJ-MM-TT.json
//   node scripts/backup-firestore.js ./pfad     → in anderen Ordner
//
// ACHTUNG: Die Datei enthält Personendaten und Passwort-Hashes. Nur verschlüsselt aufbewahren
// (z. B. verschlüsseltes Laufwerk), nie per Mail verschicken oder ins Repository legen.
// Ergänzend zu den automatischen Firestore-Backups in der Google Cloud (siehe docs/DEPLOYMENT.md).
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { getDb } = require('../src/config/firebase');

async function main() {
  const db = getDb();
  const outDir = path.resolve(process.argv[2] || path.join(__dirname, '..', 'backups'));
  fs.mkdirSync(outDir, { recursive: true });

  const collections = await db.listCollections();
  const data = { exportedAt: new Date().toISOString(), collections: {} };
  for (const col of collections) {
    if (col.id.startsWith('_')) continue; // interne Hilfsdokumente (z. B. Health-Check)
    const snapshot = await col.get();
    data.collections[col.id] = Object.fromEntries(snapshot.docs.map(doc => [doc.id, doc.data()]));
    console.log(`  ${col.id}: ${snapshot.size} Dokumente`);
  }

  const file = path.join(outDir, `firestore-${new Date().toISOString().slice(0, 10)}.json`);
  fs.writeFileSync(file, JSON.stringify(data, null, 2), { mode: 0o600 });
  console.log(`\nBackup gespeichert: ${file}\n`);
}

main().catch(err => {
  console.error('Backup fehlgeschlagen:', err.message);
  process.exit(1);
});
