const CANTONS = [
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
  { code: 'GE', name: 'Genf', enabled: false },
  { code: 'JU', name: 'Jura', enabled: false },
  { code: 'NE', name: 'Neuenburg', enabled: false },
  { code: 'TI', name: 'Tessin', enabled: false },
  { code: 'VD', name: 'Waadt', enabled: false },
];

const CANTON_CODES = CANTONS.map(c => c.code);
// Nur aktive Kantone dürfen für Inserate gewählt werden (deaktivierte = spätere Erweiterung)
const ACTIVE_CANTON_CODES = CANTONS.filter(c => c.enabled).map(c => c.code);

// Beta Nordwestschweiz: Inserate vorerst nur in diesen Kantonen (muss mit client/src/utils/cantons.js übereinstimmen).
// Für alle aktiven Kantone stattdessen die auskommentierte Zeile verwenden.
const LISTING_CANTON_CODES = ['AG', 'BL', 'BS'];
// const LISTING_CANTON_CODES = ACTIVE_CANTON_CODES;

module.exports = { CANTONS, CANTON_CODES, ACTIVE_CANTON_CODES, LISTING_CANTON_CODES };
