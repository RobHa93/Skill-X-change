import { Link } from 'react-router-dom'
import { MapPin, TrendingUp, Wrench, BriefcaseBusiness, ArrowRight } from 'lucide-react'
import { formatPrice, truncate } from '../../utils/helpers'

export default function ListingCard({ listing }) {
  const isPromoted = listing.isPromoted && listing.promotedUntil
    ? new Date(listing.promotedUntil) > new Date()
    : listing.isPromoted

  return (
    <Link
      to={`/listings/${listing.id}`}
      className={`card flex flex-col hover:shadow-md transition-shadow group ${isPromoted ? 'ring-1 ring-amber-300' : ''}`}
    >
      {/* Promoted badge */}
      {isPromoted && (
        <div className="px-4 pt-3 pb-0">
          <span className="badge-promoted inline-flex items-center gap-1">
            <TrendingUp className="h-3 w-3" />
            Empfohlen
          </span>
        </div>
      )}

      <div className="p-5 flex-1 flex flex-col">
        {/* Type & Category */}
        <div className="flex items-center gap-2 mb-2">
          <span className={listing.type === 'service' ? 'badge-service' : 'badge-rental'}>
            {listing.type === 'service' ? 'Dienstleistung' : 'Vermietung'}
          </span>
          <span className="text-xs text-gray-400">{listing.category}</span>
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
            <span className="truncate">{listing.location}</span>
          </div>
          <span className="font-semibold text-primary-700 text-sm whitespace-nowrap flex-shrink-0">
            {formatPrice(listing.price, listing.priceType)}
          </span>
        </div>

        {/* Provider */}
        <div className="flex items-center gap-1.5 mt-2 text-xs text-gray-400">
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
      </div>
    </Link>
  )
}
