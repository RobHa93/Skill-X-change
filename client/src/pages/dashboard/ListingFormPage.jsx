import { useState, useEffect } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save } from 'lucide-react'
import { Link } from 'react-router-dom'
import { listingService } from '../../services/listing.service'
import { LISTING_CATEGORIES, PRICE_TYPES, FULFILLMENT_TYPES, MAX_LISTINGS_PER_USER, getErrorMessage, isAdminUser } from '../../utils/helpers'
import { LISTING_CANTONS } from '../../utils/cantons'
import Alert from '../../components/shared/Alert'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import Textarea from '../../components/ui/Textarea'
import LoadingSpinner from '../../components/shared/LoadingSpinner'
import { useAuth } from '../../context/AuthContext'
import VerifyEmailNotice from '../../components/shared/VerifyEmailNotice'
import ListingImagesField from '../../components/listings/ListingImagesField'

const TYPE_OPTIONS = [
  { value: 'service', label: 'Dienstleistung' },
  { value: 'rental', label: 'Vermietung' },
]

const emptyForm = {
  title: '', description: '', type: 'service',
  category: '',
  price: '', priceType: 'hourly',
  fulfillmentType: 'onsite',
  availableInCantons: [],
  contactPhone: '',
  status: 'active',
}

export default function ListingFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()

  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(false)
  const [fetchLoading, setFetchLoading] = useState(isEdit)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [images, setImages] = useState([]) // gespeicherte Bilder (Bearbeiten)
  const [pendingImages, setPendingImages] = useState([]) // vorgemerkte Bilder (Erstellen)
  const [uploadStatus, setUploadStatus] = useState('')
  const [limitReached, setLimitReached] = useState(false)

  // Obergrenze vorab anzeigen, damit niemand das Formular umsonst ausfüllt (der Server prüft sie beim Speichern)
  useEffect(() => {
    if (isEdit || isAdminUser(user)) return
    listingService.getMyListings()
      .then(({ listings }) => setLimitReached(listings.length >= MAX_LISTINGS_PER_USER))
      .catch(() => setLimitReached(false))
  }, [isEdit, user])

  useEffect(() => {
    if (!isEdit) return
    listingService.getMyListing(id)
      .then(({ listing }) => {
        setForm({
          title: listing.title || '',
          description: listing.description || '',
          type: listing.type || 'service',
          category: listing.category || '',
          price: listing.price ?? '',
          priceType: listing.priceType || 'hourly',
          fulfillmentType: listing.fulfillmentType || (listing.type === 'rental' ? 'by_agreement' : 'onsite'),
          availableInCantons: listing.availableInCantons || [],
          contactPhone: listing.contactPhone || '',
          status: listing.status || 'active',
        })
        setImages(Array.isArray(listing.images) ? listing.images.filter(i => i && typeof i === 'object') : [])
      })
      .catch(() => setError('Inserat konnte nicht geladen werden.'))
      .finally(() => setFetchLoading(false))
  }, [id, isEdit])

  function handleChange(e) {
    const { name, value } = e.target
    setForm(f => {
      const updated = { ...f, [name]: value }
      if (name === 'type') {
        updated.category = ''
        updated.priceType = value === 'service' ? 'hourly' : 'daily'
        updated.fulfillmentType = value === 'service' ? 'onsite' : 'pickup'
      }
      return updated
    })
    setFieldErrors(fe => ({ ...fe, [name]: '' }))
  }

  function toggleCanton(code) {
    setForm(f => {
      const already = f.availableInCantons.includes(code)
      return {
        ...f,
        availableInCantons: already
          ? f.availableInCantons.filter(c => c !== code)
          : [...f.availableInCantons, code],
      }
    })
    setFieldErrors(fe => ({ ...fe, availableInCantons: '' }))
  }

  function validate() {
    const errors = {}
    if (!form.title.trim()) errors.title = 'Titel erforderlich'
    if (!form.description.trim()) errors.description = 'Beschreibung erforderlich'
    if (!form.category) errors.category = 'Kategorie erforderlich'
    if (form.availableInCantons.length === 0) errors.availableInCantons = 'Mindestens ein Kanton erforderlich'
    if (form.price && isNaN(Number(form.price))) errors.price = 'Ungültiger Preis'
    return errors
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    const errors = validate()
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setLoading(true)
    try {
      const { status, ...fields } = form
      const data = {
        ...fields,
        price: form.price === '' ? null : Number(form.price),
      }
      // Status nur beim Bearbeiten senden – und nicht, wenn die Moderation das Inserat gesperrt hat
      if (isEdit && status !== 'suspended') data.status = status
      if (isEdit) {
        await listingService.updateListing(id, data)
        setSuccess('Inserat erfolgreich aktualisiert.')
      } else {
        const { listing } = await listingService.createListing(data)
        // Vorgemerkte Bilder nach dem Speichern hochladen
        const failed = []
        for (const [index, item] of pendingImages.entries()) {
          setUploadStatus(`Bild ${index + 1} von ${pendingImages.length} wird hochgeladen…`)
          try {
            await listingService.uploadImage(listing.id, item.blob)
          } catch (uploadErr) {
            failed.push(`${item.name}: ${getErrorMessage(uploadErr)}`)
          }
        }
        setUploadStatus('')
        if (failed.length) {
          // Inserat existiert bereits – zum Bearbeiten wechseln, dort lassen sich Bilder erneut hochladen
          navigate(`/dashboard/listings/${listing.id}/edit`, {
            replace: true,
            state: { notice: `Inserat gespeichert, aber nicht alle Bilder konnten hochgeladen werden. ${failed.join(' ')}` },
          })
          return
        }
        navigate('/dashboard/listings')
      }
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const categoryOptions = LISTING_CATEGORIES[form.type] || []
  const priceTypeOptions = PRICE_TYPES[form.type] || []
  const fulfillmentOptions = FULFILLMENT_TYPES[form.type] || []

  if (fetchLoading) return <LoadingSpinner />

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/dashboard/listings" className="btn-ghost p-2">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-3xl text-ink">
          {isEdit ? 'Inserat bearbeiten' : 'Neues Inserat erstellen'}
        </h1>
      </div>

      {!isEdit && <VerifyEmailNotice />}
      {limitReached && (
        <Alert
          type="warning"
          message={`Du hast bereits ${MAX_LISTINGS_PER_USER} Inserate (inaktive zählen mit). Lösche eines unter «Meine Inserate», um ein neues zu erstellen.`}
        />
      )}
      {location.state?.notice && <Alert type="warning" message={location.state.notice} dismissible />}
      {error && <Alert type="error" message={error} dismissible />}
      {success && <Alert type="success" message={success} dismissible />}

      <form onSubmit={handleSubmit} noValidate>
        <div className="space-y-6">
          {/* Basic info */}
          <div className="card p-6 space-y-5">
            <h2 className="font-semibold text-ink border-b border-primary-100 pb-3">Grundinformationen</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Typ"
                name="type"
                value={form.type}
                onChange={handleChange}
                options={TYPE_OPTIONS}
              />
              <Select
                label="Kategorie"
                name="category"
                value={form.category}
                onChange={handleChange}
                options={categoryOptions}
                placeholder="Kategorie wählen…"
                error={fieldErrors.category}
              />
            </div>

            <Input
              label="Titel"
              name="title"
              value={form.title}
              onChange={handleChange}
              error={fieldErrors.title}
              placeholder="z. B. Elektroinstallation, Rasenmäher zur Miete…"
              maxLength={100}
            />

            <Textarea
              label="Beschreibung"
              name="description"
              value={form.description}
              onChange={handleChange}
              error={fieldErrors.description}
              placeholder="Beschreibe dein Angebot, deine Erfahrung, Verfügbarkeit…"
              rows={5}
              maxLength={2000}
            />
          </div>

          {/* Bilder */}
          <div className="card p-6 space-y-4">
            <h2 className="font-semibold text-ink border-b border-primary-100 pb-3">Bilder</h2>
            <ListingImagesField
              listingId={isEdit ? id : null}
              images={images}
              onImagesChange={setImages}
              pending={pendingImages}
              onPendingChange={setPendingImages}
            />
          </div>

          {/* Price & Fulfillment */}
          <div className="card p-6 space-y-5">
            <h2 className="font-semibold text-ink border-b border-primary-100 pb-3">Preis & Abwicklung</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Preis (CHF)"
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                error={fieldErrors.price}
                placeholder="z. B. 50"
                min="0"
                hint="Leer lassen für 'Nach Absprache'"
              />
              <Select
                label="Preistyp"
                name="priceType"
                value={form.priceType}
                onChange={handleChange}
                options={priceTypeOptions}
              />
            </div>

            <Select
              label={form.type === 'rental' ? 'Abwicklung' : 'Durchführung'}
              name="fulfillmentType"
              value={form.fulfillmentType}
              onChange={handleChange}
              options={fulfillmentOptions}
            />
          </div>

          {/* Available Cantons */}
          <div className="card p-6 space-y-4">
            <h2 className="font-semibold text-ink border-b border-primary-100 pb-3">Verfügbarkeit</h2>
            <div>
              <p className="label mb-2">Verfügbar in Kanton(en)</p>
              <p className="text-xs text-gray-600 mb-3">
                Wähle alle Kantone, in denen du dein Angebot anbietest. Während der Beta ist skillXchange in der Nordwestschweiz verfügbar.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                {LISTING_CANTONS.map(canton => {
                  const selected = form.availableInCantons.includes(canton.code)
                  return (
                    <label
                      key={canton.code}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer text-sm transition-colors select-none ${
                        selected
                          ? 'bg-primary-50 border-primary-400 text-primary-700 font-medium'
                          : 'border-primary-100 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleCanton(canton.code)}
                        className="sr-only"
                      />
                      <span className="w-7 font-mono text-xs text-gray-600">{canton.code}</span>
                      <span className="truncate">{canton.name}</span>
                    </label>
                  )
                })}
              </div>
              {fieldErrors.availableInCantons && (
                <p className="text-sm text-red-600 mt-2">{fieldErrors.availableInCantons}</p>
              )}
            </div>
          </div>

          {/* Contact */}
          <div className="card p-6 space-y-5">
            <h2 className="font-semibold text-ink border-b border-primary-100 pb-3">Kontaktangaben</h2>
            <p className="text-sm text-gray-600">
              Anfragen über das Kontaktformular erhältst du an deine Konto-E-Mail
              {user?.email && <> <strong className="font-medium text-gray-800">{user.email}</strong></>}.
              Deine E-Mail-Adresse wird nicht öffentlich angezeigt.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Telefon (optional)"
                type="tel"
                name="contactPhone"
                value={form.contactPhone}
                onChange={handleChange}
                placeholder="+41 79 123 45 67"
                hint="Wird öffentlich im Inserat angezeigt"
              />
            </div>
          </div>

          {/* Status (edit only) */}
          {isEdit && (
            <div className="card p-6">
              <h2 className="font-semibold text-ink border-b border-primary-100 pb-3 mb-4">Status</h2>
              {form.status === 'suspended' ? (
                <Alert
                  type="warning"
                  message="Dieses Inserat wurde von der Moderation gesperrt und ist nicht öffentlich sichtbar. Du kannst es weiterhin bearbeiten – freigeben kann es nur ein Admin."
                />
              ) : (
                <Select
                  label="Inseratsstatus"
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  options={[
                    { value: 'active', label: 'Aktiv – öffentlich sichtbar' },
                    { value: 'inactive', label: 'Inaktiv – nicht sichtbar' },
                  ]}
                />
              )}
            </div>
          )}

          {/* Submit */}
          <div className="flex gap-3 justify-end">
            <Link to="/dashboard/listings" className="btn-secondary">Abbrechen</Link>
            <Button
              type="submit"
              loading={loading}
              className="gap-2"
              disabled={!isEdit && (user?.emailVerified === false || limitReached)}
              title={!isEdit && user?.emailVerified === false ? 'Bitte zuerst die E-Mail-Adresse bestätigen' : undefined}
            >
              <Save className="h-4 w-4" />
              {uploadStatus || (isEdit ? 'Änderungen speichern' : 'Inserat erstellen')}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
