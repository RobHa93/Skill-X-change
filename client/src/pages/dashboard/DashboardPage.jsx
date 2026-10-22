import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ListPlus, ArrowRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { listingService } from '../../services/listing.service'
import { formatUserLocation } from '../../utils/cantons'
import { formatPrice, getCategoryLabel, getListingStatus } from '../../utils/helpers'
import Alert from '../../components/shared/Alert'
import VerifyEmailNotice from '../../components/shared/VerifyEmailNotice'
import ListingThumb from '../../components/listings/ListingThumb'

const RECENT_COUNT = 5

export default function DashboardPage() {
  const { user } = useAuth()
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    listingService.getMyListings()
      .then(({ listings }) => setListings(listings))
      .catch(() => setError('Deine Inserate konnten nicht geladen werden.'))
      .finally(() => setLoading(false))
  }, [])

  const summary = [
    { label: 'Aktiv', value: listings.filter(l => l.status === 'active').length },
    { label: 'Inaktiv', value: listings.filter(l => l.status === 'inactive').length },
    { label: 'Empfohlen', value: listings.filter(l => l.isPromoted).length },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl text-ink">Hallo {user?.firstName}</h1>
          <p className="text-gray-600 mt-1">
            {user?.userType === 'business'
              ? `Gewerbliches Konto${user.businessName ? ` – ${user.businessName}` : ''}`
              : 'Privates Konto'}
            {' · '}
            {formatUserLocation(user?.location) || 'Kein Standort angegeben'}
          </p>
        </div>
        <Link to="/dashboard/listings/new" className="btn-primary self-start sm:self-auto">
          <ListPlus className="h-4 w-4" aria-hidden="true" />
          Neues Inserat
        </Link>
      </div>

      <VerifyEmailNotice />

      {error && <Alert type="error" message={error} />}

      {loading ? (
        <RecentSkeleton />
      ) : listings.length > 0 ? (
        <section aria-labelledby="meine-inserate" className="card">
          <div className="px-5 sm:px-6 py-4 border-b border-primary-100 flex flex-wrap items-center gap-x-6 gap-y-3">
            <h2 id="meine-inserate" className="text-lg text-ink">Deine Inserate</h2>
            <dl className="flex gap-5 text-sm order-last sm:order-none w-full sm:w-auto">
              {summary.map(({ label, value }) => (
                <div key={label} className="flex items-baseline gap-1.5">
                  <dt className="text-gray-600">{label}</dt>
                  <dd className="font-semibold text-ink tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
            <Link to="/dashboard/listings" className="ml-auto inline-flex items-center gap-1 py-1 text-sm font-medium text-primary-700 hover:text-primary-800">
              Alle verwalten <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="divide-y divide-primary-100">
            {listings.slice(0, RECENT_COUNT).map(listing => {
              const status = getListingStatus(listing.status)
              return (
                <li key={listing.id} className="px-5 sm:px-6 py-3.5 flex items-center gap-4">
                  <ListingThumb listing={listing} className="h-12 w-12 shrink-0 rounded-lg" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-ink truncate">{listing.title}</p>
                    <p className="text-sm text-gray-600 truncate">
                      {getCategoryLabel(listing.category, listing.type)} · {formatPrice(listing.price, listing.priceType)}
                    </p>
                  </div>
                  <span className={`badge hidden sm:inline-flex ${status.className}`}>{status.label}</span>
                  {listing.isPromoted && <span className="badge-promoted hidden sm:inline-flex">Boost</span>}
                  <Link
                    to={`/dashboard/listings/${listing.id}/edit`}
                    className="shrink-0 rounded-full px-3 py-2 text-sm font-medium text-primary-700 hover:bg-primary-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                  >
                    Bearbeiten
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      ) : !error && (
        <EmptyState />
      )}
    </div>
  )
}

function EmptyState() {
  return (
    <div className="card px-6 py-12 sm:py-16 text-center">
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
        <ListPlus className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="text-xl text-ink mb-2">Noch keine Inserate</h2>
      <p className="text-gray-600 max-w-sm mx-auto mb-6 text-pretty">
        Biete eine Dienstleistung an oder vermiete Werkzeug und Material an Leute aus deiner Region.
      </p>
      <Link to="/dashboard/listings/new" className="btn-primary">
        Erstes Inserat erstellen
      </Link>
    </div>
  )
}

function RecentSkeleton() {
  return (
    <div className="card" aria-busy="true" aria-label="Inserate werden geladen">
      <div className="px-6 py-4 border-b border-primary-100">
        <div className="h-5 w-32 rounded bg-primary-100/70 animate-pulse" />
      </div>
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="px-6 py-3.5 flex items-center gap-4 border-b border-primary-100 last:border-b-0">
          <div className="h-12 w-12 rounded-lg bg-primary-50 animate-pulse" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/2 rounded bg-primary-100/70 animate-pulse" />
            <div className="h-3 w-1/3 rounded bg-primary-50 animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  )
}
