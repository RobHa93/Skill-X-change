import { useState } from 'react'
import { MailWarning } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { authService } from '../../services/auth.service'
import { getErrorMessage } from '../../utils/helpers'

// Hinweis für Konten mit unbestätigter E-Mail-Adresse (inkl. "Link erneut senden")
export default function VerifyEmailNotice({ className = '' }) {
  const { user } = useAuth()
  const [state, setState] = useState({ status: 'idle', message: '' })

  if (!user || user.emailVerified !== false) return null

  async function resend() {
    setState({ status: 'sending', message: '' })
    try {
      const { message } = await authService.resendVerification()
      setState({ status: 'sent', message })
    } catch (err) {
      setState({ status: 'error', message: getErrorMessage(err) })
    }
  }

  return (
    <div className={`rounded-xl border border-amber-200 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center gap-3 ${className}`} role="status">
      <MailWarning className="h-5 w-5 text-amber-600 shrink-0" />
      <div className="flex-1 text-sm text-amber-900">
        <p className="font-medium">Bitte bestätige deine E-Mail-Adresse</p>
        <p className="text-amber-800">
          Wir haben einen Link an <strong>{user.email}</strong> gesendet. Erst danach kannst du Inserate veröffentlichen.
        </p>
        {state.message && (
          <p className={`mt-1 ${state.status === 'error' ? 'text-red-700' : 'text-green-800'}`}>{state.message}</p>
        )}
      </div>
      <button
        type="button"
        onClick={resend}
        disabled={state.status === 'sending' || state.status === 'sent'}
        className="btn-secondary text-sm py-1.5 shrink-0"
      >
        {state.status === 'sending' ? 'Wird gesendet…' : state.status === 'sent' ? 'Gesendet' : 'Link erneut senden'}
      </button>
    </div>
  )
}
