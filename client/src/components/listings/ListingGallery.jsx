import { useState } from 'react'

// Bildergalerie der Detailseite: grosses Bild + Vorschaubilder
export default function ListingGallery({ images = [], title }) {
  const [active, setActive] = useState(0)
  if (!images.length) return null
  const current = images[Math.min(active, images.length - 1)]

  return (
    <div className="space-y-3">
      <div className="aspect-[4/3] sm:aspect-[16/10] max-h-[30rem] w-full overflow-hidden rounded-xl bg-primary-50">
        <img src={current.url} alt={`${title} – Bild ${active + 1} von ${images.length}`} className="h-full w-full object-contain" />
      </div>
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {images.map((img, index) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Bild ${index + 1} anzeigen`}
              aria-current={index === active ? 'true' : undefined}
              className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg ring-2 transition-all focus:outline-none focus-visible:ring-primary-500 ${index === active ? 'ring-primary-600' : 'ring-transparent opacity-70 hover:opacity-100'}`}
            >
              <img src={img.url} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
