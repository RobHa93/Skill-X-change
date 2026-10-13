import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  MapPin, Calendar, BriefcaseBusiness, User, ArrowLeft,
  TrendingUp, Shield, Phone, Mail, MessageSquare, Tag, ChevronRight,
  Truck, MonitorSmartphone, HandshakeIcon
} from 'lucide-react'
import { listingService } from '../services/listing.service'
import { formatPrice, formatDate, getFulfillmentLabel, getListingStatus, getCategoryLabel, publicDisplayName } from '../utils/helpers'
import { useAuth } from '../context/AuthContext'
import { getCantonName, getCantonNames } from '../utils/cantons'
import LoadingSpinner from '../components/shared/LoadingSpinner'
import Alert from '../components/shared/Alert'
import ContactModal from '../components/listings/ContactModal'
import ListingGallery from '../components/listings/ListingGallery'

const FULFILLMENT_ICONS = {
  pickup: <Truck className="h-4 w-4 text-gray-400" />,
  delivery: <Truck className="h-4 w-4 text-gray-400" />,
  onsite: <MapPin className="h-4 w-4 text-gray-400" />,
  remote: <MonitorSmartphone className="h-4 w-4 text-gray-400" />,
  by_agreement: <HandshakeIcon className="h-4 w-4 text-gray-400" />,
}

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
              ? { displayName: publicDisplayName(user), userType: user.userType, businessName: user.businessName, location: user.location }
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

  if (loading) return <LoadingSpinner fullPage />
  if (error) return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <Alert type="error" message={error} />
      <Link to="/listings" className="btn-secondary mt-4 inline-flex gap-2"><ArrowLeft className="h-4 w-4" />Zurück zu Inseraten</Link>
    </div>
  )
  if (!listing) return null

  const isPromoted = listing.isPromoted
  const cantonLabel = ownerCantonLabel(listing.owner)
  const availableCantons = listing.availableInCantons?.length > 0
    ? getCantonNames(listing.availableInCantons)
    : null
  const fulfillment = listing.fulfillmentType

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {isPreview && (
        <div className="mb-5">
          <Alert
            type="warning"
            message={`Vorschau – dieses Inserat ist nicht öffentlich sichtbar (Status: ${getListingStatus(listing.status).label}).`}
          />
        </div>
      )}

      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link to="/listings" className="hover:text-primary-600 flex items-center gap-1">
          <ArrowLeft className="h-3.5 w-3.5" />Inserate
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-gray-900 font-medium truncate">{listing.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-5">
          <ListingGallery images={Array.isArray(listing.images) ? listing.images.filter(i => i && typeof i === 'object') : []} title={listing.title} />
          <div className="card p-6">
            {/* Badges */}
            <div className="flex items-center gap-2 flex-wrap mb-3">
              {isPromoted && (
                <span className="badge-promoted inline-flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />Empfohlen
                </span>
              )}
              <span className={listing.type === 'service' ? 'badge-service' : 'badge-rental'}>
                {listing.type === 'service' ? 'Dienstleistung' : 'Vermietung'}
              </span>
              <span className="badge bg-gray-100 text-gray-600">{getCategoryLabel(listing.category, listing.type)}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">{listing.title}</h1>

            {/* Key info */}
            <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-6">
              {availableCantons && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  Verfügbar in: {availableCantons}
                </span>
              )}
              {fulfillment && (
                <span className="flex items-center gap-1.5">
                  {FULFILLMENT_ICONS[fulfillment]}
                  {getFulfillmentLabel(fulfillment)}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-gray-400" />
                {formatDate(listing.createdAt)}
              </span>
            </div>

            {/* Price */}
            <div className="bg-primary-50 rounded-md p-4 mb-6">
              <p className="text-sm text-primary-600 font-medium mb-1">Preis</p>
              <p className="text-3xl font-bold text-primary-700">{formatPrice(listing.price, listing.priceType)}</p>
            </div>

            {/* Description */}
            <div>
              <h2 className="font-semibold text-gray-900 mb-3">Beschreibung</h2>
              <div className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                {listing.description}
              </div>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="bg-amber-50 border border-amber-200 rounded-md p-4 flex items-start gap-3">
            <Shield className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-800 mb-1">Hinweis zur Abwicklung</p>
              <p className="text-sm text-amber-700 leading-relaxed">
                skillXchange vermittelt nur den Kontakt. Zahlung und Abwicklung erfolgen direkt zwischen Anbieter und Interessent.
                Die Plattform übernimmt keine Garantie für Leistungen oder Vereinbarungen.
              </p>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Anbieter */}
          <div className="card p-5">
            <h2 className="font-semibold text-gray-900 mb-4">Anbieter</h2>
            <div className="flex items-center gap-3 mb-4">
              <div className="h-12 w-12 rounded-full bg-primary-100 text-primary-700 font-bold text-lg flex items-center justify-center flex-shrink-0">
                {listing.owner?.displayName?.[0] || '?'}
              </div>
              <div>
                <p className="font-medium text-gray-900">{listing.owner?.displayName || 'Anbieter'}</p>
                {listing.owner?.userType === 'business' ? (
                  <span className="badge-business inline-flex items-center gap-1 mt-1">
                    <BriefcaseBusiness className="h-3 w-3" />
                    {listing.owner?.businessName || 'Gewerbe'}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs text-gray-500 mt-1">
                    <User className="h-3 w-3" />Privatperson
                  </span>
                )}
              </div>
            </div>

            {/* Nur Kanton anzeigen, nie den genauen Wohnort */}
            {cantonLabel && (
              <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                <MapPin className="h-4 w-4" />
                Anbieter aus {cantonLabel}
              </div>
            )}

            {/* Contact button – in der Vorschau nicht möglich, weil das Inserat nicht öffentlich ist */}
            {!isPreview && (
              <button
                onClick={() => setShowContact(true)}
                className="btn-primary w-full justify-center gap-2 py-3"
              >
                <MessageSquare className="h-4 w-4" />
                Kontakt aufnehmen
              </button>
            )}

            {listing.contactPhone && (
              <a
                href={`tel:${listing.contactPhone}`}
                className="btn-secondary w-full justify-center gap-2 py-2.5 mt-2"
              >
                <Phone className="h-4 w-4" />
                {listing.contactPhone}
              </a>
            )}
          </div>

          {/* Details */}
          <div className="card p-5">
            <h2 className="font-semibold text-gray-900 mb-3">Details</h2>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Typ</span>
                <span className="font-medium text-gray-800">{listing.type === 'service' ? 'Dienstleistung' : 'Vermietung'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Kategorie</span>
                <span className="font-medium text-gray-800">{getCategoryLabel(listing.category, listing.type)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Anbietertyp</span>
                <span className="font-medium text-gray-800">{listing.providerType === 'business' ? 'Gewerblich' : 'Privat'}</span>
              </div>
              {fulfillment && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">{listing.type === 'rental' ? 'Abwicklung' : 'Durchführung'}</span>
                  <span className="font-medium text-gray-800">{getFulfillmentLabel(fulfillment)}</span>
                </div>
              )}
              {availableCantons && (
                <div className="flex items-start justify-between gap-2">
                  <span className="text-gray-500 flex-shrink-0">Verfügbar in</span>
                  <span className="font-medium text-gray-800 text-right">{availableCantons}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Contact Modal */}
      {showContact && (
        <ContactModal
          listing={listing}
          onClose={() => setShowContact(false)}
        />
      )}
    </div>
  )
}
