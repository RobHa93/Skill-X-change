export const CANTONS = [
  { code: 'AG', name: 'Aargau', enabled: true },
  { code: 'AI', name: 'Appenzell Innerrhoden', enabled: true },
  { code: 'AR', name: 'Appenzell Ausserrhoden', enabled: true },
  { code: 'BE', name: 'Bern', enabled: true },
  { code: 'BL', name: 'Basel-Landschaft', enabled: true },
  { code: 'BS', name: 'Basel-Stadt', enabled: true },
  { code: 'FR', name: 'Freiburg', enabled: true },
  { code: 'GL', name: 'Glarus', enabled: true },
  { code: 'GR', name: 'Graubünden', enabled: true },
  { code: 'LU', name: 'Luzern', enabled: true },
  { code: 'NW', name: 'Nidwalden', enabled: true },
  { code: 'OW', name: 'Obwalden', enabled: true },
  { code: 'SG', name: 'St. Gallen', enabled: true },
  { code: 'SH', name: 'Schaffhausen', enabled: true },
  { code: 'SO', name: 'Solothurn', enabled: true },
  { code: 'SZ', name: 'Schwyz', enabled: true },
  { code: 'TG', name: 'Thurgau', enabled: true },
  { code: 'UR', name: 'Uri', enabled: true },
  { code: 'VS', name: 'Wallis', enabled: true },
  { code: 'ZG', name: 'Zug', enabled: true },
  { code: 'ZH', name: 'Zürich', enabled: true },
  // Nicht primär deutschsprachig – für spätere Erweiterung deaktiviert
  { code: 'GE', name: 'Genf', enabled: false },
  { code: 'JU', name: 'Jura', enabled: false },
  { code: 'NE', name: 'Neuenburg', enabled: false },
  { code: 'TI', name: 'Tessin', enabled: false },
  { code: 'VD', name: 'Waadt', enabled: false },
]

export const ACTIVE_CANTONS = CANTONS.filter(c => c.enabled)

// Beta Nordwestschweiz: Inserate vorerst nur in diesen Kantonen (muss mit server/src/utils/cantons.js übereinstimmen).
// Für alle aktiven Kantone stattdessen die auskommentierte Zeile verwenden.
const LISTING_CANTON_CODES = ['AG', 'BL', 'BS']
// const LISTING_CANTON_CODES = ACTIVE_CANTONS.map(c => c.code)

export const LISTING_CANTONS = ACTIVE_CANTONS.filter(c => LISTING_CANTON_CODES.includes(c.code))

export function getCantonName(code) {
  return CANTONS.find(c => c.code === code)?.name || code
}

export function getCantonNames(codes) {
  if (!Array.isArray(codes)) return ''
  return codes.map(getCantonName).join(', ')
}

export const CANTON_CODES = ACTIVE_CANTONS.map(c => c.code)

// user.location ist entweder { city, canton } (neues Format) oder ein Legacy-String
export function formatUserLocation(location) {
  if (!location) return null
  if (typeof location === 'string') return location || null
  const { city, canton } = location
  if (city && canton) return `${city} (${getCantonName(canton)})`
  if (city) return city
  if (canton) return getCantonName(canton)
  return null
}
