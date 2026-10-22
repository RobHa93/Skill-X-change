// Erlaubte Werte für Inserate – muss mit client/src/utils/helpers.js übereinstimmen.

const LISTING_TYPES = ['service', 'rental'];

const CATEGORIES = {
  service: ['elektrik', 'gartenarbeit', 'schreiner', 'umzug', 'nachhilfe', 'reinigung', 'montage', 'reparatur', 'it', 'sonstige'],
  rental: ['werkzeug', 'garten', 'bau', 'fahrzeuge', 'reinigung', 'fest', 'elektronik', 'sonstiges'],
};

const PRICE_TYPES = {
  service: ['hourly', 'fixed', 'negotiable'],
  rental: ['daily', 'weekly', 'negotiable'],
};

const FULFILLMENT_TYPES = {
  service: ['onsite', 'remote', 'by_agreement'],
  rental: ['pickup', 'delivery', 'by_agreement'],
};

// active/inactive setzt der Besitzer, suspended nur ein Admin (Moderation), deleted = Soft-Delete
const OWNER_STATUSES = ['active', 'inactive'];
const ADMIN_STATUSES = ['active', 'inactive', 'suspended', 'deleted'];

const MAX_PRICE = 1_000_000;

// Nicht gelöschte Inserate pro Benutzer (aktiv, inaktiv und gesperrt zählen); Admins sind ausgenommen.
// Muss mit client/src/utils/helpers.js übereinstimmen.
const MAX_LISTINGS_PER_USER = 5;

// Prüft die Felder, die voneinander abhängen, auf dem vollständigen (ggf. zusammengeführten) Inserat.
// Gibt eine Fehlermeldung zurück oder null.
function checkListingConsistency(listing) {
  const { type } = listing;
  if (!LISTING_TYPES.includes(type)) return 'Ungültiger Typ.';
  if (!CATEGORIES[type].includes(listing.category)) {
    return 'Die Kategorie passt nicht zum gewählten Typ.';
  }
  if (!PRICE_TYPES[type].includes(listing.priceType)) {
    return 'Der Preistyp passt nicht zum gewählten Typ.';
  }
  if (!FULFILLMENT_TYPES[type].includes(listing.fulfillmentType)) {
    return type === 'rental'
      ? 'Ungültige Abwicklungsart für Vermietung.'
      : 'Ungültige Durchführungsart für Dienstleistung.';
  }
  return null;
}

module.exports = {
  LISTING_TYPES,
  CATEGORIES,
  PRICE_TYPES,
  FULFILLMENT_TYPES,
  OWNER_STATUSES,
  ADMIN_STATUSES,
  MAX_PRICE,
  MAX_LISTINGS_PER_USER,
  checkListingConsistency,
};
