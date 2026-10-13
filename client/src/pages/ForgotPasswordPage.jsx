import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, MailCheck } from 'lucide-react'
import { authService } from '../services/auth.service'
import { getErrorMessage } from '../utils/helpers'
import Alert from '../components/shared/Alert'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import AuthShell from '../components/layout/AuthShell'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await authService.forgotPassword(email.trim())
      setSent(true)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const backToLogin = (
    <Link to="/login" className="inline-flex items-center gap-1.5 font-medium text-primary-700 hover:text-primary-800">
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      Zurück zum Login
    </Link>
  )

  if (sent) {
    return (
      <AuthShell footer={backToLogin}>
        <div className="text-center" role="status">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-primary-100 mb-4">
            <MailCheck className="h-7 w-7 text-primary-700" aria-hidden="true" />
          </div>
          <h1 className="text-2xl text-ink mb-2">Prüfe dein Postfach</h1>
          <p className="text-gray-600 leading-relaxed">
            Falls ein Konto mit <strong className="text-ink">{email.trim()}</strong> existiert, haben wir einen Link zum
            Zurücksetzen gesendet. Er ist 30 Minuten gültig. Schau auch im Spam-Ordner nach.
          </p>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Passwort vergessen?"
      subtitle="Gib deine E-Mail-Adresse ein – wir senden dir einen Link zum Zurücksetzen."
      footer={backToLogin}
    >
      {error && <div className="mb-5"><Alert type="error" message={error} dismissible /></div>}
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <Input
          label="E-Mail-Adresse"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="deine@email.ch"
          required
          autoComplete="email"
        />
        <Button type="submit" loading={loading} className="w-full py-3">
          Link senden
        </Button>
      </form>
    </AuthShell>
  )
}
