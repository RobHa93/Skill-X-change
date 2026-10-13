import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckCircle, XCircle } from 'lucide-react'
import { authService } from '../services/auth.service'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../utils/helpers'
import AuthShell from '../components/layout/AuthShell'
import LoadingSpinner from '../components/shared/LoadingSpinner'

export default function VerifyEmailPage() {
  const { token } = useParams()
  const { user, updateUser } = useAuth()
  const [state, setState] = useState({ status: 'loading', message: '' })
  // Der Link ist nur einmal gültig – im React-StrictMode läuft der Effekt sonst doppelt
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    authService.verifyEmail(token)
      .then(({ message }) => setState({ status: 'success', message }))
      .catch(err => setState({ status: 'error', message: getErrorMessage(err) }))
  }, [token])

  // Eingeloggte Benutzer: Bestätigung sofort übernehmen
  useEffect(() => {
    if (state.status === 'success' && user && user.emailVerified === false) {
      authService.getMe().then(({ user: fresh }) => updateUser(fresh)).catch(() => {})
    }
  }, [state.status, user, updateUser])

  return (
    <AuthShell>
        <div className="text-center" aria-live="polite">
          {state.status === 'loading' && (
            <>
              <LoadingSpinner />
              <p className="text-gray-500 text-sm mt-2">E-Mail-Adresse wird bestätigt…</p>
            </>
          )}

          {state.status === 'success' && (
            <>
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary-100 mb-5">
                <CheckCircle className="h-8 w-8 text-primary-700" />
              </div>
              <h1 className="text-2xl text-ink mb-2">E-Mail bestätigt</h1>
              <p className="text-gray-500 text-sm mb-6">Du kannst jetzt Inserate veröffentlichen.</p>
              <Link to={user ? '/dashboard/listings/new' : '/login'} className="btn-primary">
                {user ? 'Erstes Inserat erstellen' : 'Zum Login'}
              </Link>
            </>
          )}

          {state.status === 'error' && (
            <>
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-5">
                <XCircle className="h-8 w-8 text-red-600" />
              </div>
              <h1 className="text-2xl text-ink mb-2">Bestätigung fehlgeschlagen</h1>
              <p className="text-gray-500 text-sm mb-6">{state.message}</p>
              <Link to={user ? '/dashboard' : '/login'} className="btn-secondary">
                {user ? 'Zum Dashboard – neuen Link anfordern' : 'Zum Login'}
              </Link>
            </>
          )}
        </div>
    </AuthShell>
  )
}
