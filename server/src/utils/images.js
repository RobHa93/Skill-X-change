// Prüfung hochgeladener Bilder anhand der Datei-Signatur (nicht des Content-Type-Headers).

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_IMAGES_PER_LISTING = 5;

const TYPES = {
  jpeg: { ext: 'jpg', contentType: 'image/jpeg' },
  png: { ext: 'png', contentType: 'image/png' },
  webp: { ext: 'webp', contentType: 'image/webp' },
};

function detectImageType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpeg';
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

// JPEG: APP1-Segment mit "Exif" vor dem Bildinhalt (SOS)
function jpegHasExif(buffer) {
  let offset = 2;
  while (offset + 4 <= buffer.length) {
    if (buffer[offset] !== 0xff) return false;
    const marker = buffer[offset + 1];
    if (marker === 0xda || marker === 0xd9) return false; // Start of Scan / End of Image
    const length = buffer.readUInt16BE(offset + 2);
    if (marker === 0xe1 && buffer.toString('ascii', offset + 4, offset + 8) === 'Exif') return true;
    offset += 2 + length;
  }
  return false;
}

// PNG: Chunk "eXIf"
function pngHasExif(buffer) {
  let offset = 8;
  while (offset + 8 <= buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString('ascii', offset + 4, offset + 8);
    if (type === 'eXIf') return true;
    if (type === 'IEND') return false;
    offset += 12 + length;
  }
  return false;
}

// WebP: RIFF-Chunk "EXIF"
function webpHasExif(buffer) {
  let offset = 12;
  while (offset + 8 <= buffer.length) {
    const type = buffer.toString('ascii', offset, offset + 4);
    const length = buffer.readUInt32LE(offset + 4);
    if (type === 'EXIF') return true;
    offset += 8 + length + (length % 2);
  }
  return false;
}

// EXIF kann Aufnahmeort (GPS), Gerät und Zeitpunkt enthalten – solche Bilder werden abgelehnt.
// Das Frontend codiert Bilder vor dem Upload neu und entfernt EXIF dabei automatisch.
function hasExifMetadata(buffer, type) {
  if (type === 'jpeg') return jpegHasExif(buffer);
  if (type === 'png') return pngHasExif(buffer);
  if (type === 'webp') return webpHasExif(buffer);
  return false;
}

function publicImageUrl(bucketName, path, token) {
  return `https://firebasestorage.googleapis.com/v0/b/${bucketName}/o/${encodeURIComponent(path)}?alt=media&token=${token}`;
}

// Öffentliche Sicht auf die Bilder eines Inserats: nur unsere eigenen Storage-URLs
function publicImages(images) {
  if (!Array.isArray(images)) return [];
  return images
    .filter(img => img && typeof img === 'object' && typeof img.url === 'string'
      && img.url.startsWith('https://firebasestorage.googleapis.com/'))
    .map(img => ({ id: img.id, url: img.url }));
}

module.exports = {
  MAX_IMAGE_BYTES,
  MAX_IMAGES_PER_LISTING,
  TYPES,
  detectImageType,
  hasExifMetadata,
  publicImageUrl,
  publicImages,
};
