// Modulare Firebase-Admin-API (ab firebase-admin v14 ist die alte admin.apps/admin.firestore()-API entfernt)
const { initializeApp, getApps, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

let db;

function initFirebase() {
  const existing = getApps();
  if (existing.length > 0) return existing[0];

  const privateKey = process.env.FIREBASE_PRIVATE_KEY
    ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
    : undefined;

  const app = initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey,
    }),
  });

  console.log('[Firebase] Initialized successfully');
  return app;
}

function getDb() {
  if (!db) {
    db = getFirestore(initFirebase());
  }
  return db;
}

module.exports = { initFirebase, getDb };
