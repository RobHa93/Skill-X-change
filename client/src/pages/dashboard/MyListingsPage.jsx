import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ListPlus, Pencil, Trash2, ExternalLink, Pause, Play, TrendingUp } from 'lucide-react'
import { listingService } from '../../services/listing.service'
import { formatPrice, formatDate, getListingStatus, getCategoryLabel, isAdminUser, MAX_LISTINGS_PER_USER } from '../../utils/helpers'
import { useAuth } from '../../context/AuthContext'
import { getCantonNames } from '../../utils/cantons'
import ListingThumb from '../../components/listings/ListingThumb'
import LoadingSpinner from '../../components/shared/LoadingSpinner'
import Alert from '../../components/shared/Alert'
import Button from '../../components/ui/Button'
import ConfirmDialog from '../../components/ui/ConfirmDialog'

export default function MyListingsPage() {
  const { user } = useAuth()
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState(null)

  useEffect(() => { fetchListings() }, [])

  async function fetchListings() {
    setLoading(true)
    try {
      const { listings } = await listingService.getMyListings()
      setListings(listings)
    } catch {
      setError('Inserate konnten nicht geladen werden.')
    } finally {
      setLoading(false)
    }
  }

  async function toggleStatus(listing) {
    const newStatus = listing.status === 'active' ? 'inactive' : 'active'
    setActionLoading(listing.id + '-status')
    try {
      await listingService.updateListing(listing.id, { status: newStatus })
      setListings(ls => ls.map(l => l.id === listing.id ? { ...l, status: newStatus } : l))
    } catch {
      setError('Status konnte nicht geändert werden.')
    } finally {
      setActionLoading(null)
    }
  }

  // Löschen erst nach Bestätigung im Dialog
  const [pendingDelete, setPendingDelete] = useState(null)

  function deleteListing(listing) {
    setPendingDelete(listing)
  }

  async function confirmDelete() {
    const listing = pendingDelete
    setActionLoading(listing.id + '-delete')
    try {
      await listingService.deleteListing(listing.id)
      setListings(ls => ls.filter(l => l.id !== listing.id))
      setPendingDelete(null)
    } catch {
      setError('Inserat konnte nicht gelöscht werden.')
      setPendingDelete(null)
    } finally {
      setActionLoading(null)
    }
  }

  const deleteDialog = (
    <ConfirmDialog
      open={Boolean(pendingDelete)}
      title="Inserat löschen?"
      message={pendingDelete ? `«${pendingDelete.title}» wird gelöscht und ist nicht mehr auffindbar. Bilder werden ebenfalls entfernt.` : ''}
      confirmLabel="Löschen"
      loading={Boolean(pendingDelete && actionLoading === pendingDelete.id + '-delete')}
      onConfirm={confirmDelete}
      onCancel={() => setPendingDelete(null)}
    />
  )

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl text-ink">Meine Inserate</h1>
          {!isAdminUser(user) && (
            <p className="text-sm text-gray-600 mt-1 tabular-nums">{listings.length} von {MAX_LISTINGS_PER_USER} Inseraten</p>
          )}
        </div>
        <Link to="/dashboard/listings/new" className="btn-primary whitespace-nowrap">
          <ListPlus className="h-4 w-4" aria-hidden="true" />
          Neues Inserat
        </Link>
      </div>

      {error && <Alert type="error" message={error} dismissible />}

      {listings.length === 0 ? (
        <div className="card px-6 py-12 sm:py-16 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
            <ListPlus className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="text-xl text-ink mb-2">Keine Inserate vorhanden</h2>
          <p className="text-gray-600 max-w-sm mx-auto mb-6">Erstelle dein erstes Inserat – es ist kostenlos und in wenigen Minuten online.</p>
          <Link to="/dashboard/listings/new" className="btn-primary">Inserat erstellen</Link>
        </div>
      ) : (
        <ul className="card divide-y divide-primary-100">
          {listings.map(listing => (
            <li key={listing.id} className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center gap-4">
              <div className="flex flex-1 min-w-0 gap-4">
                <ListingThumb listing={listing} className="h-16 w-16 shrink-0 rounded-lg" iconClassName="h-6 w-6" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h2 className="font-sans tracking-normal text-base font-semibold text-ink truncate">{listing.title}</h2>
                    {listing.isPromoted && <span className="badge-promoted"><TrendingUp className="h-3 w-3" aria-hidden="true" /> Boost</span>}
                    <span className={`badge ${getListingStatus(listing.status).className}`}>
                      {getListingStatus(listing.status).label}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    {listing.type === 'service' ? 'Dienstleistung' : 'Vermietung'} ·{' '}
                    {getCategoryLabel(listing.category, listing.type)} ·{' '}
                    {formatPrice(listing.price, listing.priceType)} ·{' '}
                    {getCantonNames(listing.availableInCantons) || listing.location}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">Erstellt {formatDate(listing.createdAt)}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 md:flex-shrink-0">
                <Link
                  to={`/dashboard/listings/${listing.id}/edit`}
                  className="btn-secondary text-sm flex-1 md:flex-none"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  Bearbeiten
                </Link>
                <Button
                  variant="ghost"
                  className="sm:min-w-[8.75rem]"
                  onClick={() => toggleStatus(listing)}
                  loading={actionLoading === listing.id + '-status'}
                  disabled={listing.status === 'suspended'}
                  title={listing.status === 'suspended' ? 'Von der Moderation gesperrt' : undefined}
                >
                  {listing.status === 'active'
                    ? <Pause className="h-4 w-4" aria-hidden="true" />
                    : <Play className="h-4 w-4" aria-hidden="true" />}
                  {/* Auf schmalen Bildschirmen nur das Icon, der Text bleibt für Screenreader */}
                  <span className="sr-only sm:not-sr-only">
                    {listing.status === 'active' ? 'Deaktivieren' : 'Aktivieren'}
                  </span>
                </Button>
                <Link
                  to={`/listings/${listing.id}`}
                  className="inline-flex items-center justify-center rounded-full p-2.5 text-gray-600 hover:bg-primary-50 hover:text-ink transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                  aria-label={`Vorschau von «${listing.title}»`}
                  title="Vorschau"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-red-700 hover:bg-red-50"
                  onClick={() => deleteListing(listing)}
                  loading={actionLoading === listing.id + '-delete'}
                  aria-label={`«${listing.title}» löschen`}
                  title="Löschen"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {deleteDialog}
    </div>
  )
}
