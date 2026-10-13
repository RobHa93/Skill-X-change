import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ListPlus, Pencil, Trash2, Eye, EyeOff, TrendingUp } from 'lucide-react'
import { listingService } from '../../services/listing.service'
import { formatPrice, formatDate, getListingStatus, getCategoryLabel } from '../../utils/helpers'
import { getCantonNames } from '../../utils/cantons'
import LoadingSpinner from '../../components/shared/LoadingSpinner'
import Alert from '../../components/shared/Alert'
import Button from '../../components/ui/Button'
import ConfirmDialog from '../../components/ui/ConfirmDialog'

export default function MyListingsPage() {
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
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Meine Inserate</h1>
        <Link to="/dashboard/listings/new" className="btn-primary gap-2">
          <ListPlus className="h-4 w-4" />
          Neues Inserat
        </Link>
      </div>

      {error && <Alert type="error" message={error} dismissible />}

      {listings.length === 0 ? (
        <div className="card p-12 text-center">
          <ListPlus className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="font-semibold text-gray-700 mb-2">Keine Inserate vorhanden</h3>
          <p className="text-gray-500 text-sm mb-6">Erstelle dein erstes Inserat.</p>
          <Link to="/dashboard/listings/new" className="btn-primary">Inserat erstellen</Link>
        </div>
      ) : (
        <div className="card divide-y divide-gray-100">
          {listings.map(listing => (
            <div key={listing.id} className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h3 className="font-semibold text-gray-900 truncate">{listing.title}</h3>
                  {listing.isPromoted && <span className="badge-promoted"><TrendingUp className="h-3 w-3" /> Boost</span>}
                  <span className={`badge ${getListingStatus(listing.status).className}`}>
                    {getListingStatus(listing.status).label}
                  </span>
                </div>
                <p className="text-sm text-gray-500">
                  {listing.type === 'service' ? 'Dienstleistung' : 'Vermietung'} ·{' '}
                  {getCategoryLabel(listing.category, listing.type)} ·{' '}
                  {formatPrice(listing.price, listing.priceType)} ·{' '}
                  {getCantonNames(listing.availableInCantons) || listing.location}
                </p>
                <p className="text-xs text-gray-500 mt-1">Erstellt {formatDate(listing.createdAt)}</p>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <Link
                  to={`/listings/${listing.id}`}
                  className="btn-ghost py-1.5 px-3 text-sm"
                  title="Vorschau"
                >
                  <Eye className="h-4 w-4" />
                </Link>
                <Link
                  to={`/dashboard/listings/${listing.id}/edit`}
                  className="btn-secondary py-1.5 px-3 text-sm"
                >
                  <Pencil className="h-4 w-4" />
                  Bearbeiten
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleStatus(listing)}
                  loading={actionLoading === listing.id + '-status'}
                  disabled={listing.status === 'suspended'}
                  title={listing.status === 'suspended'
                    ? 'Von der Moderation gesperrt'
                    : listing.status === 'active' ? 'Deaktivieren' : 'Aktivieren'}
                >
                  {listing.status === 'active' ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-500 hover:bg-red-50"
                  onClick={() => deleteListing(listing)}
                  loading={actionLoading === listing.id + '-delete'}
                  title="Löschen"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
      {deleteDialog}
    </div>
  )
}
