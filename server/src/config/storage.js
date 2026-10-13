// Firebase Storage für Inseratsbilder. Ohne FIREBASE_STORAGE_BUCKET ist der Bild-Upload deaktiviert.
const { getStorage } = require('firebase-admin/storage');
const { initFirebase } = require('./firebase');

let bucket;

function getBucket() {
  const name = process.env.FIREBASE_STORAGE_BUCKET;
  if (!name) return null;
  if (!bucket) bucket = getStorage(initFirebase()).bucket(name);
  return bucket;
}

module.exports = { getBucket };
