import { getCategoryIcon } from './categoryIcons'

// Titelbild eines Inserats; ohne Bild eine nach Typ getönte Fläche mit Kategorie-Icon
const PLACEHOLDER_TONE = {
  service: 'bg-primary-50 text-primary-400',
  rental: 'bg-accent-50 text-accent-400',
}

export default function ListingThumb({ listing, iconClassName = 'h-5 w-5', className = '' }) {
  const coverUrl = Array.isArray(listing.images) ? listing.images[0]?.url : null

  if (coverUrl) {
    return (
      <div className={`overflow-hidden bg-primary-50 ${className}`}>
        <img src={coverUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
      </div>
    )
  }

  const CategoryIcon = getCategoryIcon(listing.type, listing.category)
  return (
    <div className={`flex items-center justify-center ${PLACEHOLDER_TONE[listing.type] || PLACEHOLDER_TONE.service} ${className}`}>
      <CategoryIcon className={iconClassName} aria-hidden="true" />
    </div>
  )
}
