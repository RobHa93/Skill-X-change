import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, MailCheck } from 'lucide-react'
import { authService } from '../services/auth.service'
import { getErrorMessage } from '../utils/helpers'
import Alert from '../components/shared/Alert'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import BrandIcon from '../components/shared/BrandIcon'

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
      await authService.forgotPassword(email)
      setSent(true)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-primary-600 font-bold text-2xl">
            <BrandIcon className="h-9 w-9" />
            skillXchange
          </Link>
        </div>

        <div className="card p-8">
          {sent ? (
            <div className="text-center">
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-5">
                <MailCheck className="h-8 w-8 text-green-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">E-Mail gesendet</h2>
              <p className="text-gray-500 text-sm leading-relaxed">
                Falls ein Konto mit dieser E-Mail-Adresse existiert, hast du soeben eine E-Mail mit einem Reset-Link erhalten. Der Link ist 30 Minuten gültig.
              </p>
              <Link to="/login" className="inline-flex items-center gap-2 mt-6 text-primary-600 font-medium text-sm hover:text-primary-700">
                <ArrowLeft className="h-4 w-4" />
                Zurück zum Login
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">Passwort zurücksetzen</h1>
              <p className="text-gray-500 text-sm mb-6">
                Gib deine E-Mail-Adresse ein. Du erhältst einen Reset-Link.
              </p>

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
                  Reset-Link senden
                </Button>
              </form>

              <div className="mt-6">
                <Link to="/login" className="inline-flex items-center gap-2 text-sm text-primary-600 font-medium hover:text-primary-700">
                  <ArrowLeft className="h-4 w-4" />
                  Zurück zum Login
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
