// Bilder vor dem Upload im Browser verkleinern und neu codieren.
// Nebeneffekt (gewollt): EXIF-Metadaten wie GPS-Position, Kamera und Aufnahmezeit werden dabei entfernt.

export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const MAX_IMAGES = 5
const MAX_SOURCE_BYTES = 25 * 1024 * 1024 // Originaldatei (vor dem Verkleinern)
const MAX_DIMENSION = 1600
const QUALITY = 0.82

async function loadBitmap(file) {
  if ('createImageBitmap' in window) {
    // 'from-image' berücksichtigt die EXIF-Ausrichtung (Hochformat-Fotos vom Handy)
    return createImageBitmap(file, { imageOrientation: 'from-image' })
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    return img
  } finally {
    URL.revokeObjectURL(url)
  }
}

function canvasToBlob(canvas, type, quality) {
  return new Promise(resolve => canvas.toBlob(resolve, type, quality))
}

export async function prepareImage(file) {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    throw new Error(`"${file.name}" ist kein unterstütztes Bild (JPG, PNG oder WebP).`)
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new Error(`"${file.name}" ist zu gross (max. 25 MB).`)
  }

  const bitmap = await loadBitmap(file)
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(bitmap, 0, 0, width, height)
  if (typeof bitmap.close === 'function') bitmap.close()

  // WebP bevorzugt; ältere Browser liefern dafür null oder PNG → dann JPEG
  let blob = await canvasToBlob(canvas, 'image/webp', QUALITY)
  if (!blob || blob.type !== 'image/webp') blob = await canvasToBlob(canvas, 'image/jpeg', QUALITY)
  if (!blob) throw new Error(`"${file.name}" konnte nicht verarbeitet werden.`)
  return blob
}
