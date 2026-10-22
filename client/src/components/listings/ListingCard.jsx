import { Link } from 'react-router-dom'
import { MapPin, TrendingUp, BriefcaseBusiness, BadgeCheck } from 'lucide-react'
import { formatPrice, getFulfillmentLabel, getCategoryLabel, getListingTypeLabel } from '../../utils/helpers'
import { getCantonName } from '../../utils/cantons'
import { getCategoryIcon } from './categoryIcons'

// Inseratkarte: auf Mobile kompakt (Bild links), ab sm als Kachel mit Titelbild oben
export default function ListingCard({ listing }) {
  const isPromoted = listing.isPromoted && listing.promotedUntil
    ? new Date(listing.promotedUntil) > new Date()
    : listing.isPromoted

  const cantons = Array.isArray(listing.availableInCantons) ? listing.availableInCantons : []
  const locationLabel = cantons.length
    ? `${getCantonName(cantons[0])}${cantons.length > 1 ? ` +${cantons.length - 1}` : ''}`
    : null

  const coverUrl = Array.isArray(listing.images) ? listing.images[0]?.url : null
  const CategoryIcon = getCategoryIcon(listing.type, listing.category)
  const isBusiness = listing.providerType === 'business'

  return (
    <Link
      to={`/listings/${listing.id}`}
      className={`group flex sm:flex-col overflow-hidden rounded-xl bg-white ring-1 transition duration-300 ease-out-expo hover:-translate-y-0.5 hover:shadow-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${isPromoted ? 'ring-accent-300' : 'ring-primary-100 hover:ring-primary-300'}`}
    >
      {/* Bild bzw. Platzhalter */}
      <div className="relative w-28 min-h-[7.5rem] shrink-0 sm:w-auto sm:min-h-0 sm:aspect-[4/3] bg-primary-50 overflow-hidden">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <CategoryIcon className="h-8 w-8 sm:h-10 sm:w-10 text-primary-300" aria-hidden="true" />
          </div>
        )}
        {isPromoted && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-white/95 px-1.5 py-0.5 text-[11px] font-semibold text-accent-700 shadow-sm">
            <TrendingUp className="h-3 w-3" aria-hidden="true" />
            Empfohlen
          </span>
        )}
      </div>

      <div className="flex-1 min-w-0 p-3.5 sm:p-4 flex flex-col">
        <p className="text-xs text-gray-600 truncate">
          {getListingTypeLabel(listing.type)} · {getCategoryLabel(listing.category, listing.type)}
        </p>

        <h3 className="mt-1 font-semibold text-ink leading-snug line-clamp-2 group-hover:text-primary-700 transition-colors">
          {listing.title}
        </h3>

        <p className="mt-1 font-semibold text-primary-700 text-sm">
          {formatPrice(listing.price, listing.priceType)}
        </p>

        <div className="mt-auto pt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600">
          {locationLabel && (
            <span className="inline-flex items-center gap-1 min-w-0">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-gray-600" aria-hidden="true" />
              <span className="truncate">{locationLabel}</span>
            </span>
          )}
          {listing.fulfillmentType && (
            <span className="hidden sm:inline">{getFulfillmentLabel(listing.fulfillmentType)}</span>
          )}
          {isBusiness && (
            <span className="inline-flex items-center gap-1 text-sky-800">
              {listing.owner?.isBusinessVerified ? <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" /> : <BriefcaseBusiness className="h-3.5 w-3.5" aria-hidden="true" />}
              Gewerbe
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}

// Platzhalter während des Ladens – gleiche Form wie die Karte
export function ListingCardSkeleton() {
  return (
    <div className="flex sm:flex-col overflow-hidden rounded-xl bg-white ring-1 ring-primary-100" aria-hidden="true">
      <div className="w-28 shrink-0 sm:w-auto sm:aspect-[4/3] bg-primary-50 animate-pulse" />
      <div className="flex-1 p-3.5 sm:p-4 space-y-2.5">
        <div className="h-3 w-1/2 rounded bg-primary-50 animate-pulse" />
        <div className="h-4 w-4/5 rounded bg-primary-100/70 animate-pulse" />
        <div className="h-3.5 w-1/3 rounded bg-primary-50 animate-pulse" />
        <div className="h-3 w-2/3 rounded bg-primary-50 animate-pulse" />
      </div>
    </div>
  )
}
