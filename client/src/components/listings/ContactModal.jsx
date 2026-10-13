import { useState } from 'react'
import { Send, CheckCircle } from 'lucide-react'
import { listingService } from '../../services/listing.service'
import { getErrorMessage } from '../../utils/helpers'
import Alert from '../shared/Alert'
import Button from '../ui/Button'
import Dialog from '../ui/Dialog'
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

  // Eingeloggte Benutzer starten direkt in der Nachricht
  const focusMessage = Boolean(form.senderName && form.senderEmail)

  return (
    <Dialog open onClose={onClose} title={sent ? 'Anfrage gesendet' : 'Anfrage senden'} closeDisabled={loading}>
      {sent ? (
        <div className="text-center py-4" role="status">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-primary-100 mb-4">
            <CheckCircle className="h-7 w-7 text-primary-700" />
          </div>
          <p className="text-gray-600">
            Der Anbieter wurde per E-Mail benachrichtigt und antwortet dir direkt an <strong className="text-ink">{form.senderEmail}</strong>.
          </p>
          <button onClick={onClose} className="btn-primary mt-6" autoFocus>Schliessen</button>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-600 mb-5">
            Anfrage für: <strong className="text-ink">{listing.title}</strong>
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Dein Name"
                name="senderName"
                value={form.senderName}
                onChange={handleChange}
                placeholder="Max Muster"
                autoComplete="name"
                required
                data-autofocus={!focusMessage || undefined}
              />
              <Input
                label="Deine E-Mail"
                type="email"
                name="senderEmail"
                value={form.senderEmail}
                onChange={handleChange}
                placeholder="deine@email.ch"
                autoComplete="email"
                required
              />
            </div>
            <Textarea
              label="Nachricht"
              name="message"
              value={form.message}
              onChange={handleChange}
              placeholder="Wunschtermin, Fragen, Details zu deinem Anliegen…"
              rows={5}
              required
              maxLength={1000}
              hint={`${form.message.length}/1000 Zeichen`}
              data-autofocus={focusMessage || undefined}
            />

            <p className="text-xs text-gray-500">
              Deine Nachricht geht per E-Mail an den Anbieter. Abwicklung und Zahlung erfolgen direkt zwischen euch –
              skillXchange ist kein Vertragspartner.
            </p>

            <div className="flex flex-col-reverse sm:flex-row gap-3 pt-1">
              <button type="button" onClick={onClose} disabled={loading} className="btn-secondary sm:flex-1">Abbrechen</button>
              <Button type="submit" loading={loading} className="sm:flex-1 gap-2">
                <Send className="h-4 w-4" />
                Anfrage senden
              </Button>
            </div>
          </form>
        </>
      )}
    </Dialog>
  )
}
