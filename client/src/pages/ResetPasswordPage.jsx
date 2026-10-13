import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CheckCircle } from 'lucide-react'
import { authService } from '../services/auth.service'
import { getErrorMessage } from '../utils/helpers'
import Alert from '../components/shared/Alert'
import Button from '../components/ui/Button'
import PasswordInput, { passwordMeetsRules } from '../components/ui/PasswordInput'
import AuthShell from '../components/layout/AuthShell'

export default function ResetPasswordPage() {
  const { token } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({ password: '', confirmPassword: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setFieldErrors(fe => ({ ...fe, [e.target.name]: '' }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const errors = {}
    if (!passwordMeetsRules(form.password)) errors.password = 'Das Passwort erfüllt noch nicht alle Regeln.'
    if (form.password !== form.confirmPassword) errors.confirmPassword = 'Die Passwörter stimmen nicht überein.'
    if (Object.keys(errors).length) {
      setFieldErrors(errors)
      return
    }

    setLoading(true)
    try {
      await authService.resetPassword(token, form.password)
      setSuccess(true)
      setTimeout(() => navigate('/login'), 4000)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <AuthShell>
        <div className="text-center" role="status">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-primary-100 mb-4">
            <CheckCircle className="h-7 w-7 text-primary-700" aria-hidden="true" />
          </div>
          <h1 className="text-2xl text-ink mb-2">Passwort geändert</h1>
          <p className="text-gray-600">Du wurdest auf allen Geräten abgemeldet und wirst gleich zum Login weitergeleitet.</p>
          <Link to="/login" className="btn-primary mt-6">Zum Login</Link>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell title="Neues Passwort setzen" subtitle="Wähle ein sicheres Passwort, das du sonst nirgends verwendest.">
      {error && (
        <div className="mb-5 space-y-2">
          <Alert type="error" message={error} />
          <Link to="/forgot-password" className="inline-block text-sm font-medium text-primary-700 hover:underline underline-offset-2">
            Neuen Link anfordern
          </Link>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <PasswordInput
          label="Neues Passwort"
          name="password"
          value={form.password}
          onChange={handleChange}
          error={fieldErrors.password}
          autoComplete="new-password"
          showRules
        />
        <PasswordInput
          label="Passwort bestätigen"
          name="confirmPassword"
          value={form.confirmPassword}
          onChange={handleChange}
          error={fieldErrors.confirmPassword}
          autoComplete="new-password"
        />
        <Button type="submit" loading={loading} className="w-full py-3">
          Passwort speichern
        </Button>
      </form>
    </AuthShell>
  )
}
