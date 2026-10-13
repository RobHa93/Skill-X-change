import { useEffect, useRef, useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { listingService } from '../../services/listing.service'
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGES, prepareImage } from '../../utils/image'
import { getErrorMessage } from '../../utils/helpers'

// Bilder eines Inserats verwalten.
// - Bearbeiten (listingId gesetzt): Upload/Löschen sofort über die API.
// - Erstellen (ohne listingId): Bilder werden vorgemerkt (pending) und nach dem Speichern hochgeladen.
export default function ListingImagesField({ listingId, images = [], onImagesChange, pending = [], onPendingChange }) {
  const [uploads, setUploads] = useState([]) // { key, name, progress }
  const [errors, setErrors] = useState([])
  const inputRef = useRef(null)

  // Vorschau-URLs der vorgemerkten Bilder beim Verlassen freigeben
  const pendingRef = useRef(pending)
  pendingRef.current = pending
  useEffect(() => () => pendingRef.current.forEach(p => URL.revokeObjectURL(p.previewUrl)), [])

  const used = images.length + pending.length + uploads.length
  const remaining = MAX_IMAGES - used

  async function handleFiles(fileList) {
    setErrors([])
    const files = [...fileList]
    if (files.length > remaining) {
      setErrors([`Maximal ${MAX_IMAGES} Bilder pro Inserat – ${files.length - remaining} Bild(er) wurden nicht übernommen.`])
    }
    const accepted = files.slice(0, Math.max(0, remaining))

    if (!listingId) {
      const added = []
      for (const file of accepted) {
        try {
          const blob = await prepareImage(file)
          added.push({ key: crypto.randomUUID(), blob, previewUrl: URL.createObjectURL(blob), name: file.name })
        } catch (err) {
          setErrors(e => [...e, err.message])
        }
      }
      onPendingChange?.([...pending, ...added])
      return
    }

    let current = images
    for (const file of accepted) {
      const key = crypto.randomUUID()
      setUploads(u => [...u, { key, name: file.name, progress: 0 }])
      try {
        const blob = await prepareImage(file)
        const { image } = await listingService.uploadImage(listingId, blob, progress =>
          setUploads(u => u.map(x => (x.key === key ? { ...x, progress } : x))))
        current = [...current, image]
        onImagesChange?.(current)
      } catch (err) {
        setErrors(e => [...e, err.response ? getErrorMessage(err) : err.message])
      } finally {
        setUploads(u => u.filter(x => x.key !== key))
      }
    }
  }

  async function removeImage(image) {
    setErrors([])
    try {
      await listingService.deleteImage(listingId, image.id)
      onImagesChange?.(images.filter(i => i.id !== image.id))
    } catch (err) {
      setErrors([getErrorMessage(err)])
    }
  }

  function removePending(item) {
    URL.revokeObjectURL(item.previewUrl)
    onPendingChange?.(pending.filter(p => p.key !== item.key))
  }

  const tiles = [
    ...images.map(img => ({ key: img.id, src: img.url, onRemove: () => removeImage(img) })),
    ...pending.map(p => ({ key: p.key, src: p.previewUrl, onRemove: () => removePending(p) })),
  ]

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {tiles.map((tile, index) => (
          <div key={tile.key} className="group relative aspect-[4/3] overflow-hidden rounded-lg bg-primary-50 ring-1 ring-primary-100">
            <img src={tile.src} alt={`Bild ${index + 1}`} className="h-full w-full object-cover" />
            {index === 0 && (
              <span className="absolute left-2 top-2 rounded-md bg-white/90 px-1.5 py-0.5 text-[11px] font-medium text-primary-800">
                Titelbild
              </span>
            )}
            <button
              type="button"
              onClick={tile.onRemove}
              className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow-sm hover:bg-red-50 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              aria-label={`Bild ${index + 1} entfernen`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}

        {uploads.map(u => (
          <div key={u.key} className="relative aspect-[4/3] rounded-lg bg-primary-50 ring-1 ring-primary-100 flex flex-col items-center justify-center gap-2 px-3">
            <span className="text-xs text-gray-600 truncate max-w-full">{u.name}</span>
            <div className="h-1.5 w-full rounded-full bg-primary-100 overflow-hidden">
              <div className="h-full bg-primary-600 transition-all" style={{ width: `${u.progress}%` }} />
            </div>
            <span className="text-[11px] text-gray-600">{u.progress < 100 ? `${u.progress} %` : 'wird gespeichert…'}</span>
          </div>
        ))}

        {remaining > 0 && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="aspect-[4/3] rounded-lg border-2 border-dashed border-primary-200 text-primary-700 hover:border-primary-400 hover:bg-primary-50 flex flex-col items-center justify-center gap-1.5 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
          >
            <ImagePlus className="h-6 w-6" />
            Bild hinzufügen
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES.join(',')}
        multiple
        className="hidden"
        onChange={e => { handleFiles(e.target.files); e.target.value = '' }}
      />

      <p className="text-xs text-gray-600">
        Bis zu {MAX_IMAGES} Bilder (JPG, PNG, WebP). Bilder werden automatisch verkleinert; Standort- und Kameradaten werden entfernt.
      </p>
      {errors.map(err => <p key={err} className="text-sm text-red-600">{err}</p>)}
    </div>
  )
}
