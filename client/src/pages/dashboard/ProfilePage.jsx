import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import { getErrorMessage } from '../../utils/helpers'
import { ACTIVE_CANTONS } from '../../utils/cantons'
import Alert from '../../components/shared/Alert'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import ChangePasswordCard from './ChangePasswordCard'
import DeleteAccountCard from './DeleteAccountCard'

const userTypeOptions = [
  { value: 'private', label: 'Privatperson' },
  { value: 'business', label: 'Gewerblich / Firma' },
]

const cantonOptions = ACTIVE_CANTONS.map(c => ({ value: c.code, label: `${c.code} – ${c.name}` }))

export default function ProfilePage() {
  const { user, updateUser } = useAuth()

  // location kann ein Objekt {city, canton} oder ein legacy-String sein
  const savedLocation = user?.location
  const initialCity = typeof savedLocation === 'object' ? savedLocation?.city || '' : ''
  const initialCanton = typeof savedLocation === 'object' ? savedLocation?.canton || '' : ''

  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    userType: user?.userType || 'private',
    businessName: user?.businessName || '',
    phone: user?.phone || '',
    locationCity: initialCity,
    locationCanton: initialCanton,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      const payload = {
        firstName: form.firstName,
        lastName: form.lastName,
        // Legacy-Admins (userType 'admin', vor der Rollen-Migration) senden keinen Kontotyp
        ...(['private', 'business'].includes(form.userType) ? { userType: form.userType } : {}),
        businessName: form.businessName,
        phone: form.phone,
        location: {
          city: form.locationCity.trim(),
          canton: form.locationCanton,
        },
      }
      const { data } = await api.patch('/users/me', payload)
      updateUser(data.user)
      setSuccess('Profil erfolgreich aktualisiert.')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Profil verwalten</h1>

      {error && <Alert type="error" message={error} dismissible />}
      {success && <Alert type="success" message={success} dismissible />}

      <form onSubmit={handleSubmit} noValidate>
        <div className="space-y-6">
          <div className="card p-6 space-y-5">
            <h2 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Persönliche Angaben</h2>

            <div className="grid grid-cols-2 gap-4">
              <Input label="Vorname" name="firstName" value={form.firstName} onChange={handleChange} />
              <Input label="Nachname" name="lastName" value={form.lastName} onChange={handleChange} />
            </div>

            <Select
              label="Kontotyp"
              name="userType"
              value={form.userType}
              onChange={handleChange}
              options={userTypeOptions}
            />

            {form.userType === 'business' && (
              <Input label="Firmenname" name="businessName" value={form.businessName} onChange={handleChange} />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Wohnort"
                name="locationCity"
                value={form.locationCity}
                onChange={handleChange}
                placeholder="z. B. Erlinsbach"
                hint="Wird nicht öffentlich angezeigt"
              />
              <Select
                label="Kanton"
                name="locationCanton"
                value={form.locationCanton}
                onChange={handleChange}
                options={cantonOptions}
                placeholder="Kanton wählen…"
              />
            </div>
            <p className="text-xs text-gray-400 -mt-2">
              Öffentlich sichtbar ist nur dein Kanton, nicht dein genauer Wohnort.
            </p>

            <Input label="Telefon (optional)" type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="+41 79 123 45 67" />

            <div className="pt-2">
              <p className="text-sm text-gray-500 mb-1">E-Mail-Adresse</p>
              <p className="text-sm font-medium text-gray-800 bg-gray-50 px-3 py-2 rounded-lg border border-gray-200">{user?.email}</p>
              <p className="text-xs text-gray-400 mt-1">E-Mail kann nicht geändert werden.</p>
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" loading={loading}>Änderungen speichern</Button>
          </div>
        </div>
      </form>

      <ChangePasswordCard />
      <DeleteAccountCard />
    </div>
  )
}
