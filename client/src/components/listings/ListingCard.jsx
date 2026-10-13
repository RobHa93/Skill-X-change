import { Link } from 'react-router-dom'
import { MapPin, TrendingUp, Wrench, BriefcaseBusiness, Truck, MonitorSmartphone, HandshakeIcon, ImageOff } from 'lucide-react'
import { formatPrice, getFulfillmentLabel, getCategoryLabel } from '../../utils/helpers'
import { getCantonName } from '../../utils/cantons'

const FULFILLMENT_ICONS = {
  pickup: <Truck className="h-3 w-3" />,
  delivery: <Truck className="h-3 w-3" />,
  onsite: <MapPin className="h-3 w-3" />,
  remote: <MonitorSmartphone className="h-3 w-3" />,
  by_agreement: <HandshakeIcon className="h-3 w-3" />,
}

function truncate(str, max = 100) {
  if (!str) return ''
  return str.length <= max ? str : str.slice(0, max) + '…'
}

export default function ListingCard({ listing }) {
  const isPromoted = listing.isPromoted && listing.promotedUntil
    ? new Date(listing.promotedUntil) > new Date()
    : listing.isPromoted

  // Kanton aus availableInCantons (erstes Element) oder aus legacy location
  const primaryCanton = listing.availableInCantons?.[0]
  const locationLabel = primaryCanton
    ? getCantonName(primaryCanton)
    : listing.location || null

  const extraCantons = listing.availableInCantons?.length > 1
    ? `+${listing.availableInCantons.length - 1}`
    : null

  const fulfillment = listing.fulfillmentType
  const coverUrl = Array.isArray(listing.images) ? listing.images[0]?.url : null

  return (
    <Link
      to={`/listings/${listing.id}`}
      className={`card flex flex-col hover:border-primary-300 transition-colors group ${isPromoted ? 'ring-1 ring-accent-300' : ''}`}
    >
      {/* Titelbild */}
      <div className="relative aspect-[4/3] bg-primary-50 overflow-hidden">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-primary-200">
            <ImageOff className="h-8 w-8" aria-hidden="true" />
          </div>
        )}
        {isPromoted && (
          <span className="badge-promoted absolute left-3 top-3 inline-flex items-center gap-1 shadow-sm">
            <TrendingUp className="h-3 w-3" />
            Empfohlen
          </span>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        {/* Type & Category */}
        <div className="flex items-center gap-2 mb-2">
          <span className={listing.type === 'service' ? 'badge-service' : 'badge-rental'}>
            {listing.type === 'service' ? 'Dienstleistung' : 'Vermietung'}
          </span>
          <span className="text-xs text-gray-400">{getCategoryLabel(listing.category, listing.type)}</span>
        </div>

        {/* Title */}
        <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors leading-tight mb-2">
          {listing.title}
        </h3>

        {/* Description */}
        <p className="text-sm text-gray-500 leading-relaxed flex-1">
          {truncate(listing.description, 100)}
        </p>

        {/* Meta */}
        <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 text-sm text-gray-500 min-w-0">
            <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
            {locationLabel ? (
              <span className="truncate">
                {locationLabel}
                {extraCantons && <span className="ml-1 text-xs text-gray-400">{extraCantons}</span>}
              </span>
            ) : (
              <span className="text-gray-300 italic text-xs">Kanton nicht angegeben</span>
            )}
          </div>
          <span className="font-semibold text-primary-700 text-sm whitespace-nowrap flex-shrink-0">
            {formatPrice(listing.price, listing.priceType)}
          </span>
        </div>

        {/* Fulfillment + Provider */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            {listing.providerType === 'business' ? (
              <>
                <BriefcaseBusiness className="h-3.5 w-3.5" />
                <span>Gewerblich</span>
              </>
            ) : (
              <>
                <Wrench className="h-3.5 w-3.5" />
                <span>Privat</span>
              </>
            )}
          </div>
          {fulfillment && (
            <div className="flex items-center gap-1 text-xs text-gray-400">
              {FULFILLMENT_ICONS[fulfillment]}
              <span>{getFulfillmentLabel(fulfillment)}</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}
