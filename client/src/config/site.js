// Betreiberangaben für Impressum und Datenschutzerklärung – vor dem Go-live ausfüllen.
// Platzhalter in eckigen Klammern werden auf den Seiten deutlich markiert angezeigt.
export const OPERATOR = {
  name: '[Name der verantwortlichen Person oder des Vereins]',
  street: '[Strasse und Nr.]',
  city: '[PLZ und Ort]',
  country: 'Schweiz',
  email: 'kontakt@skillxchange.ch',
  // Optional: UID/Handelsregister, falls vorhanden (bei Verein oder Firma)
  uid: '',
}

// Stand der Rechtstexte
export const LEGAL_UPDATED = 'Oktober 2026'

export function isPlaceholder(value) {
  return typeof value === 'string' && value.startsWith('[')
}
