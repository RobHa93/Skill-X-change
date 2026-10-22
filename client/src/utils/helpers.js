// Berechtigungsrolle ist getrennt vom Kontotyp. userType 'admin' = Altdaten vor der Rollen-Migration.
export function isAdminUser(user) {
  return user?.role === 'admin' || user?.userType === 'admin'
}

// Inseratsstatus: active/inactive setzt der Besitzer, suspended nur die Moderation
const LISTING_STATUS = {
  active: { label: 'Aktiv', className: 'bg-green-50 text-green-700 border border-green-200' },
  inactive: { label: 'Inaktiv', className: 'bg-gray-100 text-gray-600 border border-gray-200' },
  suspended: { label: 'Gesperrt (Moderation)', className: 'bg-amber-50 text-amber-800 border border-amber-200' },
  deleted: { label: 'Gelöscht', className: 'bg-red-50 text-red-700 border border-red-200' },
}

// Nicht gelöschte Inserate pro Benutzer (inaktive und gesperrte zählen mit); Admins sind ausgenommen.
// Muss mit server/src/utils/listing-options.js übereinstimmen.
export const MAX_LISTINGS_PER_USER = 5

export function getListingStatus(status) {
  return LISTING_STATUS[status] || LISTING_STATUS.inactive
}

export function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}

export function formatPrice(price, priceType) {
  if (price == null || priceType === 'negotiable') return 'Nach Absprache'
  const formatted = new Intl.NumberFormat('de-CH', {
    style: 'currency',
    currency: 'CHF',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price)

  const labels = {
    hourly: '/Std.',
    daily: '/Tag',
    weekly: '/Woche',
    fixed: ' pauschal',
  }
  return `${formatted}${labels[priceType] || ''}`
}

export function formatDate(dateString) {
  if (!dateString) return ''
  return new Intl.DateTimeFormat('de-CH', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(dateString))
}

export function truncate(str, maxLength = 120) {
  if (!str) return ''
  return str.length <= maxLength ? str : str.slice(0, maxLength) + '…'
}

export function getErrorMessage(error) {
  return error?.response?.data?.error || error?.message || 'Ein Fehler ist aufgetreten.'
}

export const LISTING_CATEGORIES = {
  service: [
    { value: 'elektrik', label: 'Elektrik' },
    { value: 'gartenarbeit', label: 'Gartenarbeit' },
    { value: 'schreiner', label: 'Schreinerarbeiten' },
    { value: 'umzug', label: 'Umzugshilfe' },
    { value: 'nachhilfe', label: 'Nachhilfe' },
    { value: 'reinigung', label: 'Reinigung' },
    { value: 'montage', label: 'Montage' },
    { value: 'reparatur', label: 'Reparaturen' },
    { value: 'it', label: 'IT-Hilfe' },
    { value: 'sonstige', label: 'Sonstige Dienstleistungen' },
  ],
  rental: [
    { value: 'werkzeug', label: 'Werkzeug' },
    { value: 'garten', label: 'Garten' },
    { value: 'bau', label: 'Bau / Renovation' },
    { value: 'fahrzeuge', label: 'Fahrzeuge / Anhänger' },
    { value: 'reinigung', label: 'Reinigung' },
    { value: 'fest', label: 'Fest / Party' },
    { value: 'elektronik', label: 'Elektronik' },
    { value: 'sonstiges', label: 'Sonstiges' },
  ],
}

export const PRICE_TYPES = {
  service: [
    { value: 'hourly', label: 'Pro Stunde' },
    { value: 'fixed', label: 'Pauschal' },
    { value: 'negotiable', label: 'Nach Absprache' },
  ],
  rental: [
    { value: 'daily', label: 'Pro Tag' },
    { value: 'weekly', label: 'Pro Woche' },
    { value: 'negotiable', label: 'Nach Absprache' },
  ],
}

export const FULFILLMENT_TYPES = {
  rental: [
    { value: 'pickup', label: 'Nur Abholung' },
    { value: 'delivery', label: 'Nur Zustellung' },
    { value: 'by_agreement', label: 'Nach Absprache' },
  ],
  service: [
    { value: 'onsite', label: 'Vor Ort' },
    { value: 'remote', label: 'Remote / Online' },
    { value: 'by_agreement', label: 'Nach Absprache' },
  ],
}

const FULFILLMENT_LABELS = {
  pickup: 'Nur Abholung',
  delivery: 'Nur Zustellung',
  onsite: 'Vor Ort',
  remote: 'Remote / Online',
  by_agreement: 'Nach Absprache',
}

export function getFulfillmentLabel(value) {
  return FULFILLMENT_LABELS[value] || value
}

export function getListingTypeLabel(type) {
  return type === 'service' ? 'Dienstleistung' : type === 'rental' ? 'Vermietung' : type
}

// Lesbare Kategorie statt Rohwert (z. B. "fest" → "Fest / Party"); ohne Typ wird in beiden Listen gesucht
export function getCategoryLabel(category, type) {
  const lists = type ? [LISTING_CATEGORIES[type] || []] : Object.values(LISTING_CATEGORIES)
  for (const list of lists) {
    const match = list.find(c => c.value === category)
    if (match) return match.label
  }
  return category
}

// Öffentlicher Anbietername wie im Backend: "Vorname N."
export function publicDisplayName(user) {
  if (!user) return 'Anbieter'
  const parts = String(user.displayName || '').trim().split(/\s+/).filter(Boolean)
  const first = (user.firstName || parts[0] || '').trim()
  const last = (user.lastName || parts.slice(1).join(' ') || '').trim()
  if (!first) return 'Anbieter'
  return last ? `${first} ${last.charAt(0).toUpperCase()}.` : first
}
