import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage, isAdminUser } from '../utils/helpers'
import Alert from '../components/shared/Alert'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import BrandIcon from '../components/shared/BrandIcon'

// Nur interne Pfade übernehmen (kein Open Redirect): muss mit genau einem "/" beginnen,
// darf keine Backslashes (Browser werten "/\evil.ch" wie "//evil.ch") und keine Steuerzeichen enthalten.
function safeInternalPath(path) {
  if (typeof path !== 'string' || path.length > 500) return null
  if (!path.startsWith('/') || path.startsWith('//')) return null
  if (path.includes('\\')) return null
  if (/[\u0000-\u001f\u007f]/.test(path)) return null
  return path
}

export default function LoginPage() {
  const { login, sessionNotice } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = safeInternalPath(location.state?.from)
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(form.email, form.password)
      navigate(from || (isAdminUser(user) ? '/admin' : '/dashboard'), { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-primary-600 font-bold text-2xl mb-2">
            <BrandIcon className="h-9 w-9" />
            skillXchange
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-4">Willkommen zurück</h1>
          <p className="text-gray-500 mt-1">Melde dich in deinem Konto an</p>
        </div>

        <div className="card p-8">
          {error && <div className="mb-5"><Alert type="error" message={error} dismissible /></div>}
          {!error && sessionNotice && <div className="mb-5"><Alert type="warning" message={sessionNotice} /></div>}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <Input
              label="E-Mail-Adresse"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="deine@email.ch"
              autoComplete="email"
              required
            />

            <div className="space-y-1.5">
              <label className="label">Passwort</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  className="input pr-10"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  onClick={() => setShowPassword(s => !s)}
                  aria-label={showPassword ? 'Passwort verbergen' : 'Passwort anzeigen'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <div className="text-right">
                <Link to="/forgot-password" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                  Passwort vergessen?
                </Link>
              </div>
            </div>

            <Button type="submit" loading={loading} className="w-full py-3 text-base">
              Einloggen
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Noch kein Konto?{' '}
            <Link to="/register" className="text-primary-600 font-medium hover:text-primary-700">
              Jetzt registrieren
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
