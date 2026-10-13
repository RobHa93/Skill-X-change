import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage, isAdminUser } from '../utils/helpers'
import Alert from '../components/shared/Alert'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import PasswordInput from '../components/ui/PasswordInput'
import AuthShell from '../components/layout/AuthShell'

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
    <AuthShell
      title="Willkommen zurück"
      subtitle="Melde dich an, um Inserate zu verwalten."
      footer={<>Noch kein Konto? <Link to="/register" className="font-medium text-primary-700 hover:text-primary-800 underline-offset-2 hover:underline">Kostenlos registrieren</Link></>}
    >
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
        <div>
          <PasswordInput
            name="password"
            value={form.password}
            onChange={handleChange}
            autoComplete="current-password"
            required
          />
          <div className="text-right mt-2">
            <Link to="/forgot-password" className="text-sm text-primary-700 hover:text-primary-800 hover:underline underline-offset-2">
              Passwort vergessen?
            </Link>
          </div>
        </div>

        <Button type="submit" loading={loading} className="w-full py-3 text-base">
          Einloggen
        </Button>
      </form>
    </AuthShell>
  )
}
