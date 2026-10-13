import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { TrendingUp, Eye, EyeOff, Trash2, ExternalLink, Search } from 'lucide-react'
import { adminService } from '../../services/admin.service'
import { formatDate, formatPrice, getListingStatus } from '../../utils/helpers'
import { getCantonNames } from '../../utils/cantons'
import LoadingSpinner from '../../components/shared/LoadingSpinner'
import Alert from '../../components/shared/Alert'
import Button from '../../components/ui/Button'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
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
      <h2 className="text-xl font-bold text-gray-900">Inserate ({total})</h2>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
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
              <tr className="bg-gray-50 border-b border-gray-100 text-left">
                <th className="px-4 py-3 font-medium text-gray-600">Titel</th>
                <th className="px-4 py-3 font-medium text-gray-600">Typ</th>
                <th className="px-4 py-3 font-medium text-gray-600">Preis</th>
                <th className="px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 font-medium text-gray-600">Erstellt</th>
                <th className="px-4 py-3 font-medium text-gray-600">Aktionen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {listings.map(listing => (
                <tr key={listing.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900 truncate max-w-[180px]">{listing.title}</p>
                      {listing.isPromoted && (
                        <span className="badge-promoted inline-flex items-center gap-0.5 flex-shrink-0">
                          <TrendingUp className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">{getCantonNames(listing.availableInCantons) || listing.location}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={listing.type === 'service' ? 'badge-service' : 'badge-rental'}>
                      {listing.type === 'service' ? 'Service' : 'Miete'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{formatPrice(listing.price, listing.priceType)}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${getListingStatus(listing.status).className}`}>
                      {getListingStatus(listing.status).label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(listing.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <Link to={`/listings/${listing.id}`} className="btn-ghost p-1.5" title="Vorschau">
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                      <Button
                        variant={listing.isPromoted ? 'secondary' : 'ghost'}
                        size="sm"
                        onClick={() => togglePromote(listing)}
                        loading={actionLoading === listing.id + '-promote'}
                        title={listing.isPromoted ? 'Boost entfernen' : '7 Tage boosten'}
                        className={listing.isPromoted ? 'text-amber-600 border-amber-300' : ''}
                      >
                        <TrendingUp className="h-3.5 w-3.5" />
                      </Button>
                      {listing.status !== 'deleted' && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleStatus(listing)}
                            loading={actionLoading === listing.id + '-status'}
                            title={listing.status === 'suspended' ? 'Freigeben' : 'Sperren (Moderation)'}
                          >
                            {listing.status === 'suspended' ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:bg-red-50"
                            onClick={() => deleteListing(listing)}
                            loading={actionLoading === listing.id + '-delete'}
                            title="Löschen"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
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
          <p className="px-4 py-10 text-center text-sm text-gray-500">Keine Inserate gefunden.</p>
        )}
      </div>

      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      {deleteDialog}
    </div>
  )
}
