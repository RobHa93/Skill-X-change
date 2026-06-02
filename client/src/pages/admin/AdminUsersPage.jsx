import { useEffect, useState } from 'react'
import { CheckCircle, XCircle, Shield, ShieldOff, Building } from 'lucide-react'
import { adminService } from '../../services/admin.service'
import { formatDate } from '../../utils/helpers'
import LoadingSpinner from '../../components/shared/LoadingSpinner'
import Alert from '../../components/shared/Alert'
import Button from '../../components/ui/Button'

export default function AdminUsersPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState(null)

  useEffect(() => { fetchUsers() }, [])

  async function fetchUsers() {
    try {
      const { users } = await adminService.getUsers()
      setUsers(users)
    } catch {
      setError('Benutzer konnten nicht geladen werden.')
    } finally {
      setLoading(false)
    }
  }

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

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">Benutzer ({users.length})</h2>
      </div>

      {error && <Alert type="error" message={error} dismissible />}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-left">
                <th className="px-4 py-3 font-medium text-gray-600">Name / E-Mail</th>
                <th className="px-4 py-3 font-medium text-gray-600">Typ</th>
                <th className="px-4 py-3 font-medium text-gray-600">Registriert</th>
                <th className="px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 font-medium text-gray-600">Aktionen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map(user => (
                <tr key={user.id} className={`hover:bg-gray-50 ${user.isBlocked ? 'opacity-60' : ''}`}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{user.displayName}</p>
                    <p className="text-gray-500 text-xs">{user.email}</p>
                    {user.businessName && <p className="text-gray-400 text-xs">{user.businessName}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${
                      user.userType === 'admin' ? 'bg-red-50 text-red-700 border border-red-200' :
                      user.userType === 'business' ? 'badge-business border' :
                      'bg-gray-100 text-gray-600 border border-gray-200'
                    }`}>
                      {user.userType === 'admin' ? 'Admin' : user.userType === 'business' ? 'Gewerbe' : 'Privat'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(user.createdAt)}</td>
                  <td className="px-4 py-3">
                    {user.isBlocked ? (
                      <span className="badge bg-red-50 text-red-600 border border-red-200">Gesperrt</span>
                    ) : (
                      <span className="badge bg-green-50 text-green-600 border border-green-200">Aktiv</span>
                    )}
                    {user.userType === 'business' && user.isBusinessVerified && (
                      <span className="badge badge-business border ml-1">Verifiziert</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      {user.userType !== 'admin' && (
                        <>
                          <Button
                            variant={user.isBlocked ? 'success' : 'danger'}
                            size="sm"
                            onClick={() => toggleBlock(user)}
                            loading={actionLoading === user.id + '-block'}
                            title={user.isBlocked ? 'Entsperren' : 'Sperren'}
                          >
                            {user.isBlocked ? <ShieldOff className="h-3.5 w-3.5" /> : <Shield className="h-3.5 w-3.5" />}
                          </Button>
                          {user.userType === 'business' && (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => toggleBusinessVerified(user)}
                              loading={actionLoading === user.id + '-biz'}
                              title={user.isBusinessVerified ? 'Verifizierung entfernen' : 'Als verifiziert markieren'}
                            >
                              <Building className="h-3.5 w-3.5" />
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
      </div>
    </div>
  )
}
