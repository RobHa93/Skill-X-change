import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { MapPin, BriefcaseBusiness, BadgeCheck, User, ArrowLeft, TrendingUp, Phone, MessageSquare, Handshake } from 'lucide-react'
import { listingService } from '../services/listing.service'
import { formatPrice, formatDate, getFulfillmentLabel, getListingStatus, getCategoryLabel, getListingTypeLabel, publicDisplayName } from '../utils/helpers'
import { useAuth } from '../context/AuthContext'
import { getCantonName, getCantonNames } from '../utils/cantons'
import Alert from '../components/shared/Alert'
import ContactModal from '../components/listings/ContactModal'
import ListingGallery from '../components/listings/ListingGallery'

function ownerCantonLabel(owner) {
  const loc = owner?.location
  if (!loc) return null
  // Neues Format: { city, canton }
  if (typeof loc === 'object' && loc.canton) return getCantonName(loc.canton)
  // Legacy: plain string – nur anzeigen, wenn es ein gültiges Kantonskürzel ist
  if (typeof loc === 'string' && loc.length === 2) return getCantonName(loc)
  // Legacy-String ohne Kanton: nicht öffentlich anzeigen
  return null
}

export default function ListingDetailPage() {
  const { id } = useParams()
  const { user, loading: authLoading } = useAuth()
  const [listing, setListing] = useState(null)
  const [isPreview, setIsPreview] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showContact, setShowContact] = useState(false)

  useEffect(() => {
    if (authLoading) return
    let cancelled = false
    setLoading(true)
    setError('')

    async function load() {
      try {
        const { listing } = await listingService.getListing(id)
        if (!cancelled) { setListing(listing); setIsPreview(false) }
      } catch (err) {
        // Nicht öffentlich (inaktiv/gesperrt)? Besitzer und Admins sehen eine Vorschau.
        if (err.response?.status === 404 && user) {
          try {
            const { listing } = await listingService.getMyListing(id)
            const owner = listing.ownerId === user.id
              ? { displayName: publicDisplayName(user), userType: user.userType, businessName: user.businessName, isBusinessVerified: user.isBusinessVerified, location: user.location }
              : undefined
            if (!cancelled) { setListing({ ...listing, owner }); setIsPreview(true) }
            return
          } catch {
            // fällt auf die Fehlermeldung unten zurück
          }
        }
        if (!cancelled) {
          setError(err.response?.status === 404
            ? 'Dieses Inserat existiert nicht oder ist nicht mehr verfügbar.'
            : 'Inserat konnte nicht geladen werden.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [id, user, authLoading])

  if (loading) return <DetailSkeleton />
  if (error) return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <p className="font-display italic text-5xl text-primary-300 mb-4">Hoppla</p>
      <h1 className="text-2xl text-ink mb-2">Inserat nicht verfügbar</h1>
      <p className="text-gray-600 mb-8">{error}</p>
      <Link to="/listings" className="btn-primary"><ArrowLeft className="h-4 w-4" />Zu allen Inseraten</Link>
    </div>
  )
  if (!listing) return null

  const cantonLabel = ownerCantonLabel(listing.owner)
  const availableCantons = listing.availableInCantons?.length > 0
    ? getCantonNames(listing.availableInCantons)
    : null
  const owner = listing.owner || {}
  const isBusiness = owner.userType === 'business'
  const images = Array.isArray(listing.images) ? listing.images.filter(i => i && typeof i === 'object') : []
  const price = formatPrice(listing.price, listing.priceType)
  const facts = [
    ['Typ', getListingTypeLabel(listing.type)],
    ['Kategorie', getCategoryLabel(listing.category, listing.type)],
    [listing.type === 'rental' ? 'Abwicklung' : 'Durchführung', listing.fulfillmentType && getFulfillmentLabel(listing.fulfillmentType)],
    ['Verfügbar in', availableCantons],
    ['Inseriert am', formatDate(listing.createdAt)],
  ].filter(([, value]) => value)

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10 pb-28 lg:pb-10">
      {isPreview && (
        <div className="mb-5">
          <Alert
            type="warning"
            message={`Vorschau – dieses Inserat ist nicht öffentlich sichtbar (Status: ${getListingStatus(listing.status).label}).`}
          />
        </div>
      )}

      <nav aria-label="Brotkrümel" className="mb-5">
        <Link to="/listings" className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Alle Inserate
        </Link>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-start">
        {/* Hauptinhalt */}
        <article className="lg:col-span-2 space-y-6">
          <ListingGallery images={images} title={listing.title} />

          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-sm text-gray-600">
                {getListingTypeLabel(listing.type)} · {getCategoryLabel(listing.category, listing.type)}
              </span>
              {listing.isPromoted && (
                <span className="badge-promoted inline-flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" aria-hidden="true" />Empfohlen
                </span>
              )}
            </div>
            <h1 className="text-3xl sm:text-4xl text-ink leading-tight">{listing.title}</h1>
            <p className="mt-3 text-2xl font-semibold text-primary-700">{price}</p>
          </div>

          <section aria-labelledby="beschreibung" className="rounded-2xl bg-white ring-1 ring-primary-100 p-5 sm:p-7">
            <h2 id="beschreibung" className="text-lg text-ink mb-3">Beschreibung</h2>
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap max-w-prose">{listing.description}</p>

            <h2 className="text-lg text-ink mt-8 mb-3">Auf einen Blick</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
              {facts.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 border-b border-primary-100 pb-2.5">
                  <dt className="text-gray-600">{label}</dt>
                  <dd className="font-medium text-ink text-right">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </article>

        {/* Anbieter + Kontakt */}
        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-2xl bg-white ring-1 ring-primary-100 p-5 sm:p-6">
            <h2 className="font-sans tracking-normal text-sm font-medium text-gray-600 mb-4">Angeboten von</h2>
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-primary-100 text-primary-700 font-display text-lg font-semibold flex items-center justify-center shrink-0" aria-hidden="true">
                {(isBusiness && owner.businessName ? owner.businessName : owner.displayName || '?')[0]}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-ink truncate">
                  {isBusiness && owner.businessName ? owner.businessName : owner.displayName || 'Anbieter'}
                </p>
                <p className="text-sm text-gray-600 inline-flex items-center gap-1">
                  {isBusiness ? (
                    owner.isBusinessVerified ? (
                      <><BadgeCheck className="h-4 w-4 text-sky-700" aria-hidden="true" />Verifiziertes Gewerbe</>
                    ) : (
                      <><BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />Gewerbe{owner.displayName ? ` · ${owner.displayName}` : ''}</>
                    )
                  ) : (
                    <><User className="h-4 w-4" aria-hidden="true" />Privatperson</>
                  )}
                </p>
              </div>
            </div>

            {cantonLabel && (
              <p className="mt-4 flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                Aus dem Kanton {cantonLabel}
              </p>
            )}

            {!isPreview && (
              <div className="hidden lg:block mt-5 space-y-2">
                <button onClick={() => setShowContact(true)} className="btn-primary w-full py-3">
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  Kontakt aufnehmen
                </button>
                {listing.contactPhone && (
                  <a href={`tel:${listing.contactPhone.replace(/\s+/g, '')}`} className="btn-secondary w-full py-2.5">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    {listing.contactPhone}
                  </a>
                )}
              </div>
            )}
          </div>

          <p className="flex gap-2.5 rounded-xl bg-cream ring-1 ring-primary-100 p-4 text-sm text-gray-600">
            <Handshake className="h-5 w-5 shrink-0 text-primary-600" aria-hidden="true" />
            <span>
              Deine Anfrage geht per E-Mail an den Anbieter. Preis, Termin und Zahlung vereinbart ihr direkt –
              skillXchange ist nicht Vertragspartei.
            </span>
          </p>
        </aside>
      </div>

      {/* Mobile: Preis und Kontakt immer erreichbar */}
      {!isPreview && (
        <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-primary-100 bg-white/95 backdrop-blur px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="max-w-6xl mx-auto flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs text-gray-600 truncate">{listing.title}</p>
              <p className="font-semibold text-primary-700 truncate">{price}</p>
            </div>
            {listing.contactPhone && (
              <a
                href={`tel:${listing.contactPhone.replace(/\s+/g, '')}`}
                className="btn-secondary px-3 py-2.5"
                aria-label={`Anrufen: ${listing.contactPhone}`}
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            <button onClick={() => setShowContact(true)} className="btn-primary py-2.5 shrink-0">
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              Kontakt
            </button>
          </div>
        </div>
      )}

      {showContact && (
        <ContactModal listing={listing} onClose={() => setShowContact(false)} />
      )}
    </div>
  )
}

function DetailSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10" aria-busy="true" aria-label="Inserat wird geladen">
      <div className="h-4 w-28 rounded bg-primary-100/70 animate-pulse mb-5" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="aspect-[4/3] rounded-xl bg-primary-50 animate-pulse" />
          <div className="h-8 w-3/4 rounded bg-primary-100/70 animate-pulse" />
          <div className="h-6 w-1/4 rounded bg-primary-50 animate-pulse" />
        </div>
        <div className="h-48 rounded-2xl bg-white ring-1 ring-primary-100 animate-pulse" />
      </div>
    </div>
  )
}
