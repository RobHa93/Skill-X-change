const admin = require('firebase-admin');

let db;

function initFirebase() {
  if (admin.apps.length > 0) return admin.apps[0];

  const privateKey = process.env.FIREBASE_PRIVATE_KEY
    ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
    : undefined;

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey,
    }),
  });

  console.log('[Firebase] Initialized successfully');
  return admin.app();
}

function getDb() {
  if (!db) {
    initFirebase();
    db = admin.firestore();
  }
  return db;
}

module.exports = { initFirebase, getDb };
