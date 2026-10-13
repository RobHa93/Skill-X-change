import { useState } from 'react'
import { X, Send, CheckCircle } from 'lucide-react'
import { listingService } from '../../services/listing.service'
import { getErrorMessage } from '../../utils/helpers'
import Alert from '../shared/Alert'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Textarea from '../ui/Textarea'
import { useAuth } from '../../context/AuthContext'

export default function ContactModal({ listing, onClose }) {
  const { user } = useAuth()
  // website = Honeypot-Feld: für Menschen unsichtbar, Bots füllen es aus
  const [form, setForm] = useState({
    senderName: user ? `${user.firstName} ${user.lastName}` : '',
    senderEmail: user?.email || '',
    message: '',
    website: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await listingService.sendContact(listing.id, form)
      setSent(true)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-md shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Anfrage senden</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100" aria-label="Schliessen">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {sent ? (
            <div className="text-center py-6">
              <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-green-100 mb-4">
                <CheckCircle className="h-7 w-7 text-green-600" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Anfrage gesendet!</h3>
              <p className="text-gray-500 text-sm">
                Der Anbieter wurde per E-Mail benachrichtigt und wird sich direkt bei dir melden.
              </p>
              <button onClick={onClose} className="btn-primary mt-5">Schliessen</button>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-500 mb-5">
                Anfrage für: <strong className="text-gray-700">{listing.title}</strong>
              </p>

              {error && <div className="mb-4"><Alert type="error" message={error} /></div>}

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
                  <label htmlFor="contact-website">Website (nicht ausfüllen)</label>
                  <input
                    id="contact-website"
                    type="text"
                    name="website"
                    value={form.website}
                    onChange={handleChange}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>
                <Input
                  label="Dein Name"
                  name="senderName"
                  value={form.senderName}
                  onChange={handleChange}
                  placeholder="Max Muster"
                  required
                />
                <Input
                  label="Deine E-Mail"
                  type="email"
                  name="senderEmail"
                  value={form.senderEmail}
                  onChange={handleChange}
                  placeholder="deine@email.ch"
                  required
                />
                <Textarea
                  label="Nachricht"
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Beschreibe dein Anliegen, Wunschtermin, Fragen…"
                  rows={4}
                  required
                  maxLength={1000}
                />

                <p className="text-xs text-gray-400">
                  Die Abwicklung erfolgt direkt zwischen dir und dem Anbieter. skillXchange ist kein Vertragspartner.
                </p>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={onClose} className="btn-secondary flex-1">Abbrechen</button>
                  <Button type="submit" loading={loading} className="flex-1 gap-2">
                    <Send className="h-4 w-4" />
                    Senden
                  </Button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
