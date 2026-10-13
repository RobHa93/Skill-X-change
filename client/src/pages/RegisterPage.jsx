import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Info } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../utils/helpers'
import Alert from '../components/shared/Alert'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import BrandIcon from '../components/shared/BrandIcon'
import { ACTIVE_CANTONS } from '../utils/cantons'

const cantonOptions = ACTIVE_CANTONS.map(c => ({ value: c.code, label: `${c.code} – ${c.name}` }))

const userTypeOptions = [
  { value: 'private', label: 'Privatperson' },
  { value: 'business', label: 'Gewerblich / Firma' },
]

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '',
    password: '', confirmPassword: '',
    userType: 'private', businessName: '',
    phone: '', city: '', canton: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  function handleChange(e) {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
    setFieldErrors(fe => ({ ...fe, [name]: '' }))
  }

  function validate() {
    const errors = {}
    if (!form.firstName.trim()) errors.firstName = 'Vorname erforderlich'
    if (!form.lastName.trim()) errors.lastName = 'Nachname erforderlich'
    if (!form.email) errors.email = 'E-Mail erforderlich'
    if (form.password.length < 8) errors.password = 'Mindestens 8 Zeichen'
    if (!/[A-Z]/.test(form.password)) errors.password = 'Mindestens ein Grossbuchstabe'
    if (!/[0-9]/.test(form.password)) errors.password = 'Mindestens eine Zahl'
    if (form.password !== form.confirmPassword) errors.confirmPassword = 'Passwörter stimmen nicht überein'
    if (!form.canton) errors.canton = 'Bitte wähle deinen Kanton'
    if (form.userType === 'business' && !form.businessName.trim()) {
      errors.businessName = 'Firmenname erforderlich für gewerbliche Anmeldung'
    }
    return errors
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const errors = validate()
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setLoading(true)
    try {
      const { confirmPassword, city, canton, ...rest } = form
      await register({ ...rest, location: { city: city.trim(), canton } })
      navigate('/dashboard')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-primary-600 font-bold text-2xl">
            <BrandIcon className="h-9 w-9" />
            skillXchange
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-4">Konto erstellen</h1>
          <p className="text-gray-500 mt-1">Kostenlos registrieren und Inserate schalten</p>
        </div>

        <div className="card p-8">
          {error && <div className="mb-5"><Alert type="error" message={error} dismissible /></div>}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* Name */}
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Vorname"
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                error={fieldErrors.firstName}
                placeholder="Max"
                autoComplete="given-name"
              />
              <Input
                label="Nachname"
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                error={fieldErrors.lastName}
                placeholder="Muster"
                autoComplete="family-name"
              />
            </div>

            {/* User Type */}
            <Select
              label="Kontotyp"
              name="userType"
              value={form.userType}
              onChange={handleChange}
              options={userTypeOptions}
            />

            {form.userType === 'business' && (
              <Input
                label="Firmenname"
                name="businessName"
                value={form.businessName}
                onChange={handleChange}
                error={fieldErrors.businessName}
                placeholder="Muster GmbH"
              />
            )}

            <Input
              label="E-Mail-Adresse"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              error={fieldErrors.email}
              placeholder="deine@email.ch"
              autoComplete="email"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Kanton"
                name="canton"
                value={form.canton}
                onChange={handleChange}
                options={cantonOptions}
                placeholder="Kanton wählen…"
                error={fieldErrors.canton}
              />
              <Input
                label="Wohnort (optional)"
                name="city"
                value={form.city}
                onChange={handleChange}
                placeholder="z. B. Aarau"
                autoComplete="address-level2"
                hint="Nicht öffentlich – sichtbar ist nur der Kanton"
              />
            </div>

            <Input
              label="Telefon (optional)"
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              error={fieldErrors.phone}
              placeholder="+41 79 123 45 67"
              autoComplete="tel"
            />

            {/* Password */}
            <div className="space-y-1.5">
              <label className="label">Passwort</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  className={`input pr-10 ${fieldErrors.password ? 'border-red-400' : ''}`}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-600"
                  onClick={() => setShowPassword(s => !s)}
                  aria-label="Passwort umschalten"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password && <p className="text-sm text-red-600">{fieldErrors.password}</p>}
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <Info className="h-3.5 w-3.5" />
                Mindestens 8 Zeichen, 1 Grossbuchstabe, 1 Zahl
              </p>
            </div>

            <Input
              label="Passwort bestätigen"
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              error={fieldErrors.confirmPassword}
              placeholder="••••••••"
              autoComplete="new-password"
            />

            {/* Legal notice */}
            <p className="text-xs text-gray-500 leading-relaxed">
              Mit der Registrierung stimmst du unseren{' '}
              <Link to="/terms" className="underline hover:text-gray-600">AGB</Link>{' '}
              und der{' '}
              <Link to="/privacy" className="underline hover:text-gray-600">Datenschutzerklärung</Link>{' '}
              zu.
            </p>

            <Button type="submit" loading={loading} className="w-full py-3 text-base">
              Kostenlos registrieren
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Bereits registriert?{' '}
            <Link to="/login" className="text-primary-600 font-medium hover:text-primary-700">
              Einloggen
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
