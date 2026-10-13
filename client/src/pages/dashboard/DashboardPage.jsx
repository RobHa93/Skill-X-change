import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ListPlus, List, CheckCircle, Clock, TrendingUp, ArrowRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { listingService } from '../../services/listing.service'
import { formatUserLocation, getCantonNames } from '../../utils/cantons'
import { getListingStatus } from '../../utils/helpers'
import LoadingSpinner from '../../components/shared/LoadingSpinner'
import VerifyEmailNotice from '../../components/shared/VerifyEmailNotice'

export default function DashboardPage() {
  const { user } = useAuth()
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    listingService.getMyListings()
      .then(({ listings }) => setListings(listings))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const activeCount = listings.filter(l => l.status === 'active').length
  const inactiveCount = listings.filter(l => l.status === 'inactive').length
  const promotedCount = listings.filter(l => l.isPromoted).length

  const stats = [
    { label: 'Aktive Inserate', value: activeCount, icon: CheckCircle, color: 'text-green-600 bg-green-50' },
    { label: 'Inaktive Inserate', value: inactiveCount, icon: Clock, color: 'text-gray-600 bg-gray-100' },
    { label: 'Geboostet', value: promotedCount, icon: TrendingUp, color: 'text-amber-600 bg-amber-50' },
    { label: 'Gesamt', value: listings.length, icon: List, color: 'text-primary-600 bg-primary-50' },
  ]

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Hallo, {user?.firstName}! 👋
        </h1>
        <p className="text-gray-500 mt-1">
          {user?.userType === 'business'
            ? `Gewerbliches Konto${user.businessName ? ` – ${user.businessName}` : ''}`
            : 'Privates Konto'}
          {' · '}
          {formatUserLocation(user?.location) || 'Kein Standort angegeben'}
        </p>
      </div>

      <VerifyEmailNotice />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-5">
            <div className={`inline-flex p-2 rounded-lg ${color} mb-3`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{value}</div>
            <div className="text-sm text-gray-500">{label}</div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link to="/dashboard/listings/new" className="card p-6 hover:border-primary-300 transition-colors group">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-100 rounded-md text-primary-600">
              <ListPlus className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                Neues Inserat erstellen
              </h3>
              <p className="text-sm text-gray-500">Dienstleistung oder Vermietung anbieten</p>
            </div>
            <ArrowRight className="h-5 w-5 text-gray-500 ml-auto group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        <Link to="/dashboard/listings" className="card p-6 hover:border-primary-300 transition-colors group">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gray-100 rounded-md text-gray-600">
              <List className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                Inserate verwalten
              </h3>
              <p className="text-sm text-gray-500">{listings.length} Inserat{listings.length !== 1 ? 'e' : ''}</p>
            </div>
            <ArrowRight className="h-5 w-5 text-gray-500 ml-auto group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>
      </div>

      {/* Recent listings */}
      {loading ? (
        <LoadingSpinner />
      ) : listings.length > 0 ? (
        <div className="card">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Neueste Inserate</h2>
            <Link to="/dashboard/listings" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
              Alle anzeigen
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {listings.slice(0, 5).map(listing => (
              <div key={listing.id} className="px-6 py-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{listing.title}</p>
                  <p className="text-sm text-gray-500">{getCantonNames(listing.availableInCantons) || listing.location}</p>
                </div>
                <span className={`badge ${getListingStatus(listing.status).className}`}>
                  {getListingStatus(listing.status).label}
                </span>
                {listing.isPromoted && <span className="badge-promoted">Boost</span>}
                <Link to={`/dashboard/listings/${listing.id}/edit`} className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                  Bearbeiten
                </Link>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="card p-12 text-center">
          <ListPlus className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="font-semibold text-gray-700 mb-2">Noch keine Inserate</h3>
          <p className="text-gray-500 text-sm mb-6">Erstelle dein erstes Inserat und erreiche potenzielle Kunden.</p>
          <Link to="/dashboard/listings/new" className="btn-primary">
            Erstes Inserat erstellen
          </Link>
        </div>
      )}
    </div>
  )
}
