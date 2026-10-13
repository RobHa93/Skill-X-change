import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, BriefcaseBusiness } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../utils/helpers'
import Alert from '../components/shared/Alert'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import PasswordInput, { passwordMeetsRules } from '../components/ui/PasswordInput'
import AuthShell from '../components/layout/AuthShell'
import { ACTIVE_CANTONS } from '../utils/cantons'

const cantonOptions = ACTIVE_CANTONS.map(c => ({ value: c.code, label: `${c.code} – ${c.name}` }))

const ACCOUNT_TYPES = [
  { value: 'private', label: 'Privatperson', icon: User },
  { value: 'business', label: 'Gewerbe / Firma', icon: BriefcaseBusiness },
]

// Nach fehlgeschlagener Prüfung zum ersten fehlerhaften Feld springen
function focusFirstInvalid() {
  requestAnimationFrame(() => document.querySelector('form [aria-invalid="true"]')?.focus())
}

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '',
    password: '', confirmPassword: '',
    userType: 'private', businessName: '',
    phone: '', city: '', canton: '',
  })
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
    if (!form.firstName.trim()) errors.firstName = 'Bitte gib deinen Vornamen an.'
    if (!form.lastName.trim()) errors.lastName = 'Bitte gib deinen Nachnamen an.'
    if (form.userType === 'business' && !form.businessName.trim()) errors.businessName = 'Bitte gib den Firmennamen an.'
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.email = 'Bitte gib eine gültige E-Mail-Adresse an.'
    if (!form.canton) errors.canton = 'Bitte wähle deinen Kanton.'
    if (!passwordMeetsRules(form.password)) errors.password = 'Das Passwort erfüllt noch nicht alle Regeln.'
    if (form.password !== form.confirmPassword) errors.confirmPassword = 'Die Passwörter stimmen nicht überein.'
    return errors
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const errors = validate()
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      focusFirstInvalid()
      return
    }

    setLoading(true)
    try {
      const { confirmPassword, city, canton, ...rest } = form
      await register({ ...rest, email: rest.email.trim(), location: { city: city.trim(), canton } })
      navigate('/dashboard')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      wide
      title="Konto erstellen"
      subtitle="Kostenlos registrieren und Angebote aus deiner Region entdecken oder selbst anbieten."
      footer={<>Bereits registriert? <Link to="/login" className="font-medium text-primary-700 hover:text-primary-800 underline-offset-2 hover:underline">Einloggen</Link></>}
    >
      {error && <div className="mb-5"><Alert type="error" message={error} dismissible /></div>}

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* Kontotyp */}
        <fieldset>
          <legend className="label">Ich registriere mich als</legend>
          <div className="grid grid-cols-2 gap-2">
            {ACCOUNT_TYPES.map(({ value, label, icon: Icon }) => (
              <label
                key={value}
                className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm cursor-pointer ring-1 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-500 ${form.userType === value ? 'bg-primary-50 ring-primary-400 text-primary-800 font-medium' : 'ring-primary-100 text-gray-700 hover:ring-primary-300'}`}
              >
                <input
                  type="radio"
                  name="userType"
                  value={value}
                  checked={form.userType === value}
                  onChange={handleChange}
                  className="sr-only"
                />
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Vorname" name="firstName" value={form.firstName} onChange={handleChange} error={fieldErrors.firstName} autoComplete="given-name" />
          <Input label="Nachname" name="lastName" value={form.lastName} onChange={handleChange} error={fieldErrors.lastName} autoComplete="family-name" />
        </div>
        {form.userType === 'business' && (
          <Input label="Firmenname" name="businessName" value={form.businessName} onChange={handleChange} error={fieldErrors.businessName} autoComplete="organization" placeholder="Muster GmbH" />
        )}
        <p className="-mt-3 text-xs text-gray-500">Öffentlich erscheint nur dein Vorname mit Initial (z. B. «Anna M.») bzw. der Firmenname.</p>

        <Input
          label="E-Mail-Adresse"
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          error={fieldErrors.email}
          placeholder="deine@email.ch"
          autoComplete="email"
          hint="Hierhin senden wir den Bestätigungslink und Anfragen zu deinen Inseraten."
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
            hint="Nicht öffentlich"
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

        <PasswordInput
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

        <p className="text-xs text-gray-600 leading-relaxed">
          Mit der Registrierung stimmst du unseren{' '}
          <Link to="/terms" className="underline hover:text-ink">AGB</Link> und der{' '}
          <Link to="/privacy" className="underline hover:text-ink">Datenschutzerklärung</Link> zu.
        </p>

        <Button type="submit" loading={loading} className="w-full py-3 text-base">
          Kostenlos registrieren
        </Button>
      </form>
    </AuthShell>
  )
}
