import { useState } from 'react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { getErrorMessage } from '../../utils/helpers'
import Alert from '../../components/shared/Alert'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

const emptyForm = { currentPassword: '', newPassword: '', confirmPassword: '' }

export default function ChangePasswordCard() {
  const { replaceToken } = useAuth()
  const [form, setForm] = useState(emptyForm)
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
    if (form.newPassword !== form.confirmPassword) {
      setError('Die neuen Passwörter stimmen nicht überein.')
      return
    }
    setLoading(true)
    try {
      const { data } = await api.patch('/users/me/password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      })
      replaceToken(data.token)
      setForm(emptyForm)
      setSuccess(data.message)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="card p-6 space-y-5">
      <h2 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Passwort ändern</h2>
      {error && <Alert type="error" message={error} dismissible />}
      {success && <Alert type="success" message={success} dismissible />}
      <Input
        label="Aktuelles Passwort"
        type="password"
        name="currentPassword"
        value={form.currentPassword}
        onChange={handleChange}
        autoComplete="current-password"
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Neues Passwort"
          type="password"
          name="newPassword"
          value={form.newPassword}
          onChange={handleChange}
          autoComplete="new-password"
          hint="Mind. 8 Zeichen, 1 Grossbuchstabe, 1 Zahl"
        />
        <Input
          label="Neues Passwort bestätigen"
          type="password"
          name="confirmPassword"
          value={form.confirmPassword}
          onChange={handleChange}
          autoComplete="new-password"
        />
      </div>
      <p className="text-xs text-gray-500">Nach der Änderung wirst du auf allen anderen Geräten abgemeldet.</p>
      <div className="flex justify-end">
        <Button type="submit" loading={loading} disabled={!form.currentPassword || !form.newPassword}>
          Passwort ändern
        </Button>
      </div>
    </form>
  )
}
