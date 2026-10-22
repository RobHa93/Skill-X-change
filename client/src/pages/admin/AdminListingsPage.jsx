import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { TrendingUp, Ban, CircleCheck, Trash2, ExternalLink, Search } from 'lucide-react'
import { adminService } from '../../services/admin.service'
import { formatDate, formatPrice, getListingStatus, getListingTypeLabel } from '../../utils/helpers'
import { getCantonNames } from '../../utils/cantons'
import LoadingSpinner from '../../components/shared/LoadingSpinner'
import Alert from '../../components/shared/Alert'
import Button from '../../components/ui/Button'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import ListingThumb from '../../components/listings/ListingThumb'
import Select from '../../components/ui/Select'
import Pagination from '../../components/ui/Pagination'
import { useAdminList } from './useAdminList'

const STATUS_FILTER = [
  { value: '', label: 'Alle Status' },
  { value: 'active', label: 'Aktiv' },
  { value: 'inactive', label: 'Inaktiv' },
  { value: 'suspended', label: 'Gesperrt (Moderation)' },
  { value: 'deleted', label: 'Gelöscht' },
]

export default function AdminListingsPage() {
  const [statusFilter, setStatusFilter] = useState('')
  const fetchPage = useCallback(async params => {
    const { listings, total } = await adminService.getListings(params)
    return { items: listings, total }
  }, [])
  const {
    items: listings, setItems: setListings, total, page, setPage, totalPages,
    searchInput, setSearchInput, initialLoading, refreshing, error, setError,
  } = useAdminList(fetchPage, statusFilter ? { status: statusFilter } : {})
  const [actionLoading, setActionLoading] = useState(null)

  async function toggleStatus(listing) {
    // Moderation: sperren (Besitzer kann nicht selbst reaktivieren) oder gesperrte wieder freigeben.
    // Vom Besitzer pausierte Inserate bleiben beim Freigeben nicht ungefragt aktiv – freigegeben wird nur 'suspended'.
    const newStatus = listing.status === 'suspended' ? 'active' : 'suspended'
    setActionLoading(listing.id + '-status')
    try {
      await adminService.updateListing(listing.id, { status: newStatus })
      setListings(ls => ls.map(l => l.id === listing.id ? { ...l, status: newStatus } : l))
    } catch {
      setError('Aktion fehlgeschlagen.')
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
      await adminService.updateListing(listing.id, { status: 'deleted' })
      setListings(ls => ls.filter(l => l.id !== listing.id))
      setPendingDelete(null)
    } catch {
      setError('Aktion fehlgeschlagen.')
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

  async function togglePromote(listing) {
    const isCurrentlyPromoted = listing.isPromoted
    setActionLoading(listing.id + '-promote')
    try {
      if (isCurrentlyPromoted) {
        await adminService.updateListing(listing.id, { isPromoted: false, promotedUntil: null })
        setListings(ls => ls.map(l => l.id === listing.id ? { ...l, isPromoted: false, promotedUntil: null } : l))
      } else {
        const promotedUntil = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        await adminService.promoteListing(listing.id, { promotedUntil, promotionType: 'manual' })
        setListings(ls => ls.map(l => l.id === listing.id ? { ...l, isPromoted: true, promotedUntil } : l))
      }
    } catch {
      setError('Aktion fehlgeschlagen.')
    } finally {
      setActionLoading(null)
    }
  }

  if (initialLoading) return <LoadingSpinner />

  return (
    <div className="space-y-4">
      <h2 className="text-2xl text-ink">Inserate ({total})</h2>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-600" aria-hidden="true" />
          <input
            type="search"
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            placeholder="Titel suchen…"
            aria-label="Inserate nach Titel suchen"
            className="input pl-9"
          />
        </div>
        <div className="sm:w-56">
          <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} options={STATUS_FILTER} aria-label="Nach Status filtern" />
        </div>
      </div>

      {error && <Alert type="error" message={error} dismissible />}

      <div className={`card overflow-hidden transition-opacity ${refreshing ? 'opacity-60' : ''}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-paper border-b border-primary-100 text-left">
                <th className="px-4 py-3 font-medium text-gray-600">Titel</th>
                <th className="px-4 py-3 font-medium text-gray-600">Typ</th>
                <th className="px-4 py-3 font-medium text-gray-600">Preis</th>
                <th className="px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 font-medium text-gray-600">Erstellt</th>
                <th className="px-4 py-3 font-medium text-gray-600">Aktionen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary-100">
              {listings.map(listing => (
                <tr key={listing.id} className="hover:bg-paper/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <ListingThumb listing={listing} className="h-10 w-10 shrink-0 rounded-lg" iconClassName="h-4 w-4" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-ink truncate max-w-[220px]">{listing.title}</p>
                          {listing.isPromoted && (
                            <span className="badge-promoted inline-flex items-center gap-0.5 flex-shrink-0" title="Geboostet">
                              <TrendingUp className="h-3 w-3" aria-hidden="true" />
                              <span className="sr-only">Geboostet</span>
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-600">{getCantonNames(listing.availableInCantons) || listing.location}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={listing.type === 'service' ? 'badge-service' : 'badge-rental'}>
                      {getListingTypeLabel(listing.type)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap tabular-nums">{formatPrice(listing.price, listing.priceType)}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${getListingStatus(listing.status).className}`}>
                      {getListingStatus(listing.status).label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600 tabular-nums">{formatDate(listing.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Link
                        to={`/listings/${listing.id}`}
                        className="inline-flex items-center justify-center rounded-full p-2.5 text-gray-600 hover:bg-primary-50 hover:text-ink transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                        aria-label={`Vorschau von «${listing.title}»`}
                        title="Vorschau"
                      >
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <Button
                        variant={listing.isPromoted ? 'secondary' : 'ghost'}
                        size="icon"
                        onClick={() => togglePromote(listing)}
                        loading={actionLoading === listing.id + '-promote'}
                        aria-pressed={Boolean(listing.isPromoted)}
                        aria-label={listing.isPromoted ? 'Boost entfernen' : '7 Tage boosten'}
                        title={listing.isPromoted ? 'Boost entfernen' : '7 Tage boosten'}
                        className={listing.isPromoted ? 'text-amber-700 border-amber-300' : ''}
                      >
                        <TrendingUp className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      {listing.status !== 'deleted' && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => toggleStatus(listing)}
                            loading={actionLoading === listing.id + '-status'}
                            aria-label={listing.status === 'suspended' ? 'Freigeben' : 'Sperren (Moderation)'}
                            title={listing.status === 'suspended' ? 'Freigeben' : 'Sperren (Moderation)'}
                          >
                            {listing.status === 'suspended'
                              ? <CircleCheck className="h-4 w-4" aria-hidden="true" />
                              : <Ban className="h-4 w-4" aria-hidden="true" />}
                          </Button>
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
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {listings.length === 0 && (
          <p className="px-4 py-10 text-center text-sm text-gray-600">Keine Inserate gefunden.</p>
        )}
      </div>

      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      {deleteDialog}
    </div>
  )
}
