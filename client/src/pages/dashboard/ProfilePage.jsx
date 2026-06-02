import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { listingService } from '../../services/listing.service' // for future profile updates
import api from '../../services/api'
import { getErrorMessage } from '../../utils/helpers'
import Alert from '../../components/shared/Alert'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'

const userTypeOptions = [
  { value: 'private', label: 'Privatperson' },
  { value: 'business', label: 'Gewerblich / Firma' },
]

export default function ProfilePage() {
  const { user, login } = useAuth()
  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    userType: user?.userType || 'private',
    businessName: user?.businessName || '',
    phone: user?.phone || '',
    location: user?.location || '',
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
      await api.patch('/users/me', form)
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

            <Input label="Standort / Region" name="location" value={form.location} onChange={handleChange} placeholder="z. B. Zürich" />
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
    </div>
  )
}
