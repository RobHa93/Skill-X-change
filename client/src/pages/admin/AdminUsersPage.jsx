import { useCallback, useState } from 'react'
import { Shield, ShieldOff, Building, Search } from 'lucide-react'
import { adminService } from '../../services/admin.service'
import { formatDate, isAdminUser } from '../../utils/helpers'
import LoadingSpinner from '../../components/shared/LoadingSpinner'
import Alert from '../../components/shared/Alert'
import Button from '../../components/ui/Button'
import Pagination from '../../components/ui/Pagination'
import { useAdminList } from './useAdminList'

export default function AdminUsersPage() {
  const fetchPage = useCallback(async params => {
    const { users, total } = await adminService.getUsers(params)
    return { items: users, total }
  }, [])
  const {
    items: users, setItems: setUsers, total, page, setPage, totalPages,
    searchInput, setSearchInput, initialLoading, refreshing, error, setError,
  } = useAdminList(fetchPage)
  const [actionLoading, setActionLoading] = useState(null)

  async function toggleBlock(user) {
    const newVal = !user.isBlocked
    setActionLoading(user.id + '-block')
    try {
      await adminService.updateUser(user.id, { isBlocked: newVal })
      setUsers(us => us.map(u => u.id === user.id ? { ...u, isBlocked: newVal } : u))
    } catch {
      setError('Aktion fehlgeschlagen.')
    } finally {
      setActionLoading(null)
    }
  }

  async function toggleBusinessVerified(user) {
    const newVal = !user.isBusinessVerified
    setActionLoading(user.id + '-biz')
    try {
      await adminService.updateUser(user.id, { isBusinessVerified: newVal })
      setUsers(us => us.map(u => u.id === user.id ? { ...u, isBusinessVerified: newVal } : u))
    } catch {
      setError('Aktion fehlgeschlagen.')
    } finally {
      setActionLoading(null)
    }
  }

  if (initialLoading) return <LoadingSpinner />

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl text-ink">Benutzer ({total})</h2>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-600" aria-hidden="true" />
        <input
          type="search"
          value={searchInput}
          onChange={e => setSearchInput(e.target.value)}
          placeholder="Name, E-Mail oder Firma suchen…"
          aria-label="Name, E-Mail oder Firma suchen…"
          className="input pl-9"
        />
      </div>

      {error && <Alert type="error" message={error} dismissible />}

      <div className={`card overflow-hidden transition-opacity ${refreshing ? 'opacity-60' : ''}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-paper border-b border-primary-100 text-left">
                <th className="px-4 py-3 font-medium text-gray-600">Name / E-Mail</th>
                <th className="px-4 py-3 font-medium text-gray-600">Typ</th>
                <th className="px-4 py-3 font-medium text-gray-600">Registriert</th>
                <th className="px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 font-medium text-gray-600">Aktionen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary-100">
              {users.map(user => (
                <tr key={user.id} className={`hover:bg-paper/70 ${user.isBlocked ? 'opacity-60' : ''}`}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink">{user.displayName}</p>
                    <p className="text-gray-600 text-xs">{user.email}</p>
                    {user.businessName && <p className="text-gray-600 text-xs">{user.businessName}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${
                      isAdminUser(user) ? 'bg-primary-50 text-primary-800 border border-primary-200' :
                      user.userType === 'business' ? 'badge-business border' :
                      'bg-gray-100 text-gray-600 border border-primary-100'
                    }`}>
                      {isAdminUser(user) ? 'Admin' : user.userType === 'business' ? 'Gewerbe' : 'Privat'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600 tabular-nums">{formatDate(user.createdAt)}</td>
                  <td className="px-4 py-3">
                    {user.isBlocked ? (
                      <span className="badge bg-red-50 text-red-700 border border-red-200">Gesperrt</span>
                    ) : (
                      <span className="badge bg-green-50 text-green-700 border border-green-200">Aktiv</span>
                    )}
                    {user.userType === 'business' && user.isBusinessVerified && (
                      <span className="badge badge-business border ml-1">Verifiziert</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      {!isAdminUser(user) && (
                        <>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => toggleBlock(user)}
                            loading={actionLoading === user.id + '-block'}
                            title={user.isBlocked ? 'Entsperren' : 'Sperren'}
                            className={user.isBlocked ? '' : 'text-red-700 hover:border-red-300 hover:bg-red-50'}
                          >
                            {user.isBlocked ? <ShieldOff className="h-3.5 w-3.5" aria-hidden="true" /> : <Shield className="h-3.5 w-3.5" aria-hidden="true" />}
                            {user.isBlocked ? 'Entsperren' : 'Sperren'}
                          </Button>
                          {user.userType === 'business' && (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => toggleBusinessVerified(user)}
                              loading={actionLoading === user.id + '-biz'}
                              title={user.isBusinessVerified ? 'Verifizierung entfernen' : 'Als verifiziert markieren'}
                            >
                              <Building className="h-3.5 w-3.5" aria-hidden="true" />
                              {user.isBusinessVerified ? 'Verifizierung aufheben' : 'Verifizieren'}
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {users.length === 0 && (
          <p className="px-4 py-10 text-center text-sm text-gray-600">Keine Benutzer gefunden.</p>
        )}
      </div>

      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </div>
  )
}
