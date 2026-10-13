import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { getErrorMessage, isAdminUser } from '../../utils/helpers'
import Alert from '../../components/shared/Alert'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

export default function DeleteAccountCard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (isAdminUser(user)) return null

  async function handleDelete(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await api.delete('/users/me', { data: { password } })
      logout({ notice: data.message, skipServer: true })
      navigate('/login', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
      setLoading(false)
    }
  }

  return (
    <div className="card p-6 space-y-4 border-red-200">
      <h2 className="font-semibold text-red-700 border-b border-red-100 pb-3">Konto löschen</h2>
      <p className="text-sm text-gray-600">
        Dein Konto, alle deine Inserate und die an dich gesendeten Kontaktanfragen werden endgültig gelöscht.
        Das kann nicht rückgängig gemacht werden.
      </p>

      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className="btn-danger">
          Konto löschen …
        </button>
      ) : (
        <form onSubmit={handleDelete} noValidate className="space-y-4">
          {error && <Alert type="error" message={error} />}
          <Input
            label="Zur Bestätigung dein Passwort"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete="current-password"
          />
          <label className="flex items-start gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={e => setConfirmed(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500"
            />
            Ich verstehe, dass alle meine Daten endgültig gelöscht werden.
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button type="submit" variant="danger" loading={loading} disabled={!password || !confirmed} className="gap-2">
              <AlertTriangle className="h-4 w-4" />
              Endgültig löschen
            </Button>
            <button type="button" onClick={() => { setOpen(false); setPassword(''); setConfirmed(false); setError('') }} className="btn-secondary">
              Abbrechen
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
