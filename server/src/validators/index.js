const { body, param, query, validationResult } = require('express-validator');
const { CANTON_CODES, ACTIVE_CANTON_CODES, LISTING_CANTON_CODES } = require('../utils/cantons');
const {
  LISTING_TYPES, CATEGORIES, PRICE_TYPES, FULFILLMENT_TYPES, OWNER_STATUSES, ADMIN_STATUSES, MAX_PRICE,
} = require('../utils/listing-options');
const { USER_TYPES } = require('../utils/roles');

const ALL_CATEGORIES = [...new Set(Object.values(CATEGORIES).flat())];
const ALL_PRICE_TYPES = [...new Set(Object.values(PRICE_TYPES).flat())];
const ALL_FULFILLMENT = [...new Set(Object.values(FULFILLMENT_TYPES).flat())];

// Telefonnummern: Ziffern, Leerzeichen, +, (), - und / – mind. 6 Ziffern (Mobil und Festnetz)
const PHONE_PATTERN = /^\+?[0-9 ()\-/]{6,30}$/;
function phoneField(field) {
  return body(field)
    .optional({ values: 'falsy' })
    .isString().bail()
    .trim()
    .matches(PHONE_PATTERN).withMessage('Ungültige Telefonnummer.')
    .custom(value => (value.match(/[0-9]/g) || []).length >= 6).withMessage('Ungültige Telefonnummer.');
}

function nameField(field, label, { optional = false } = {}) {
  let chain = body(field);
  if (optional) chain = chain.optional();
  return chain
    .isString().withMessage(`${label} ist ungültig.`).bail()
    .trim()
    .notEmpty().withMessage(`${label} ist erforderlich.`)
    .isLength({ max: 50 }).withMessage(`${label} darf höchstens 50 Zeichen lang sein.`);
}

const locationFields = [
  body('location').optional({ values: 'null' }).isObject().withMessage('Ungültiger Standort.'),
  body('location.city').optional().isString().withMessage('Ungültiger Wohnort.').bail().trim().isLength({ max: 100 }),
  body('location.canton')
    .optional({ values: 'falsy' })
    .isIn(CANTON_CODES)
    .withMessage('Ungültiger Kanton.'),
];

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map(e => e.msg);
    return res.status(422).json({ error: messages[0], details: messages });
  }
  next();
}

const authValidators = {
  register: [
    body('email').isEmail().normalizeEmail().withMessage('Ungültige E-Mail-Adresse.'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Passwort muss mindestens 8 Zeichen lang sein.')
      .matches(/[A-Z]/).withMessage('Passwort muss mindestens einen Grossbuchstaben enthalten.')
      .matches(/[0-9]/).withMessage('Passwort muss mindestens eine Zahl enthalten.'),
    body('password').isLength({ max: 72 }).withMessage('Passwort darf höchstens 72 Zeichen lang sein.'),
    nameField('firstName', 'Vorname'),
    nameField('lastName', 'Nachname'),
    body('userType').optional().isIn(USER_TYPES).withMessage('Ungültiger Benutzertyp.'),
    body('businessName').optional({ values: 'null' }).isString().bail().trim().isLength({ max: 100 }),
    phoneField('phone'),
    // location als Objekt { city?, canton? } oder weggelassen (Legacy-String wird ignoriert)
    body('location.city').optional().isString().bail().trim().isLength({ max: 100 }),
    body('location.canton')
      .optional({ values: 'falsy' })
      .isIn(CANTON_CODES)
      .withMessage('Ungültiger Kanton.'),
    validate,
  ],
  login: [
    body('email').isEmail().normalizeEmail().withMessage('Ungültige E-Mail-Adresse.'),
    body('password').notEmpty().withMessage('Passwort ist erforderlich.'),
    validate,
  ],
  forgotPassword: [
    body('email').isEmail().normalizeEmail().withMessage('Ungültige E-Mail-Adresse.'),
    validate,
  ],
  verifyEmail: [
    body('token').isString().withMessage('Ungültiger Bestätigungslink.').bail()
      .isLength({ min: 64, max: 64 }).withMessage('Ungültiger Bestätigungslink.')
      .isHexadecimal().withMessage('Ungültiger Bestätigungslink.'),
    validate,
  ],
  resetPassword: [
    body('token').isString().withMessage('Token fehlt.').bail().notEmpty().withMessage('Token fehlt.'),
    body('password')
      .isString().withMessage('Passwort ist ungültig.').bail()
      .isLength({ min: 8 }).withMessage('Passwort muss mindestens 8 Zeichen lang sein.')
      .isLength({ max: 72 }).withMessage('Passwort darf höchstens 72 Zeichen lang sein.')
      .matches(/[A-Z]/).withMessage('Passwort muss mindestens einen Grossbuchstaben enthalten.')
      .matches(/[0-9]/).withMessage('Passwort muss mindestens eine Zahl enthalten.'),
    validate,
  ],
};

// Feldprüfungen für Inserate. Abhängigkeiten zwischen Feldern (Typ ↔ Kategorie ↔ Preistyp ↔ Abwicklung)
// prüft der Controller auf dem vollständigen Inserat (checkListingConsistency).
function listingFields({ partial }) {
  const field = name => (partial ? body(name).optional() : body(name));
  return [
    field('title')
      .isString().withMessage('Titel ist erforderlich.').bail()
      .trim()
      .notEmpty().withMessage('Titel ist erforderlich.')
      .isLength({ max: 100 }).withMessage('Titel darf höchstens 100 Zeichen lang sein.'),
    field('description')
      .isString().withMessage('Beschreibung ist erforderlich.').bail()
      .trim()
      .notEmpty().withMessage('Beschreibung ist erforderlich.')
      .isLength({ max: 2000 }).withMessage('Beschreibung darf höchstens 2000 Zeichen lang sein.'),
    field('type').isIn(LISTING_TYPES).withMessage('Ungültiger Typ.'),
    field('category').isIn(ALL_CATEGORIES).withMessage('Ungültige Kategorie.'),
    field('priceType').isIn(ALL_PRICE_TYPES).withMessage('Ungültiger Preistyp.'),
    field('fulfillmentType').isIn(ALL_FULFILLMENT).withMessage('Ungültige Abwicklungsart.'),
    // null = "Nach Absprache"
    body('price')
      .optional({ values: 'null' })
      .isFloat({ min: 0, max: MAX_PRICE }).withMessage('Preis muss eine Zahl zwischen 0 und 1 000 000 sein.')
      .toFloat(),
    field('availableInCantons')
      .isArray({ min: 1, max: LISTING_CANTON_CODES.length })
      .withMessage('Mindestens ein Kanton muss ausgewählt werden.'),
    body('availableInCantons.*')
      .isIn(LISTING_CANTON_CODES)
      .withMessage('Ungültiger oder nicht verfügbarer Kanton.'),
    phoneField('contactPhone'),
  ];
}

// Query-Parameter: genau ein String (doppelte Parameter wie ?a=1&a=2 kommen als Array an) – leere Werte = nicht gesetzt.
function singleQuery(name) {
  return query(name)
    .optional({ values: 'falsy' })
    .custom(value => typeof value === 'string').withMessage(`Parameter "${name}" ist ungültig.`).bail();
}

const SEARCH_SORTS = ['priceAsc', 'priceDesc'];

function paginationQuery({ maxLimit }) {
  return [
    singleQuery('page').isInt({ min: 1, max: 10000 }).withMessage('Ungültige Seitenzahl.').toInt(),
    singleQuery('limit').isInt({ min: 1, max: maxLimit }).withMessage(`limit muss zwischen 1 und ${maxLimit} liegen.`).toInt(),
  ];
}

const listingValidators = {
  create: [...listingFields({ partial: false }), validate],
  update: [
    param('id').isString().trim().notEmpty().isLength({ max: 128 }),
    ...listingFields({ partial: true }),
    body('status').optional().isIn(OWNER_STATUSES).withMessage('Ungültiger Status.'),
    validate,
  ],
  search: [
    singleQuery('search').trim().isLength({ max: 100 }).withMessage('Suchbegriff darf höchstens 100 Zeichen lang sein.'),
    singleQuery('type').isIn(LISTING_TYPES).withMessage('Ungültiger Typ.'),
    singleQuery('category').isIn(ALL_CATEGORIES).withMessage('Ungültige Kategorie.'),
    singleQuery('canton').isIn(ACTIVE_CANTON_CODES).withMessage('Ungültiger Kanton.'),
    singleQuery('fulfillmentType').isIn(ALL_FULFILLMENT).withMessage('Ungültige Abwicklungsart.'),
    singleQuery('sort').isIn(SEARCH_SORTS).withMessage('Ungültige Sortierung.'),
    singleQuery('minPrice').isFloat({ min: 0, max: MAX_PRICE }).withMessage('Ungültiger Mindestpreis.').toFloat(),
    singleQuery('maxPrice').isFloat({ min: 0, max: MAX_PRICE }).withMessage('Ungültiger Höchstpreis.').toFloat(),
    ...paginationQuery({ maxLimit: 50 }),
    validate,
  ],
  ownerRead: [
    param('id').isString().trim().notEmpty().isLength({ max: 128 }),
    validate,
  ],
};

const promotionFields = [
  body('isPromoted').optional().isBoolean({ strict: true }).withMessage('isPromoted muss true oder false sein.'),
  body('promotedUntil').optional({ values: 'null' }).isISO8601({ strict: true }).withMessage('promotedUntil muss ein Datum sein.'),
  body('promotionType').optional({ values: 'null' }).isString().bail().trim().isLength({ min: 1, max: 30 }).withMessage('Ungültiger Promotion-Typ.'),
  body('promotionPrice')
    .optional({ values: 'null' })
    .isFloat({ min: 0, max: MAX_PRICE }).withMessage('Ungültiger Promotion-Preis.')
    .toFloat(),
];

const adminListingValidators = {
  list: [
    ...paginationQuery({ maxLimit: 100 }),
    singleQuery('status').isIn(ADMIN_STATUSES).withMessage('Ungültiger Status.'),
    singleQuery('search').trim().isLength({ max: 100 }).withMessage('Suchbegriff zu lang.'),
    validate,
  ],
  update: [
    param('id').isString().trim().notEmpty().isLength({ max: 128 }),
    body('status').optional().isIn(ADMIN_STATUSES).withMessage('Ungültiger Status.'),
    ...promotionFields,
    validate,
  ],
  promote: [
    param('id').isString().trim().notEmpty().isLength({ max: 128 }),
    ...promotionFields,
    validate,
  ],
};

// Nur Kleinschreibung – Punkte und +Zusätze bleiben erhalten, damit Antworten an die echte Adresse gehen
const KEEP_EMAIL_AS_TYPED = {
  all_lowercase: true,
  gmail_remove_dots: false,
  gmail_remove_subaddress: false,
  gmail_convert_googlemaildotcom: false,
  outlookdotcom_remove_subaddress: false,
  yahoo_remove_subaddress: false,
  icloud_remove_subaddress: false,
};

const contactValidators = {
  send: [
    param('id').isString().trim().notEmpty().isLength({ max: 128 }),
    body('senderName')
      .isString().withMessage('Name ist erforderlich.').bail()
      .trim()
      .notEmpty().withMessage('Name ist erforderlich.')
      .isLength({ max: 100 }).withMessage('Name darf höchstens 100 Zeichen lang sein.'),
    body('senderEmail')
      .isString().withMessage('Gültige E-Mail erforderlich.').bail()
      .trim()
      .isEmail().withMessage('Gültige E-Mail erforderlich.').bail()
      .normalizeEmail(KEEP_EMAIL_AS_TYPED),
    body('message')
      .isString().withMessage('Nachricht ist erforderlich.').bail()
      .trim()
      .notEmpty().withMessage('Nachricht ist erforderlich.')
      .isLength({ max: 1000 }).withMessage('Nachricht darf höchstens 1000 Zeichen lang sein.'),
    // Honeypot-Feld: darf vorhanden sein, wird im Controller ausgewertet
    body('website').optional().isString().isLength({ max: 500 }),
    validate,
  ],
};

function newPasswordField(field) {
  return body(field)
    .isString().withMessage('Passwort ist ungültig.').bail()
    .isLength({ min: 8 }).withMessage('Passwort muss mindestens 8 Zeichen lang sein.')
    .isLength({ max: 72 }).withMessage('Passwort darf höchstens 72 Zeichen lang sein.')
    .matches(/[A-Z]/).withMessage('Passwort muss mindestens einen Grossbuchstaben enthalten.')
    .matches(/[0-9]/).withMessage('Passwort muss mindestens eine Zahl enthalten.');
}

function currentPasswordField(field) {
  return body(field).isString().withMessage('Passwort ist erforderlich.').bail()
    .notEmpty().withMessage('Passwort ist erforderlich.')
    .isLength({ max: 200 });
}

const userValidators = {
  changePassword: [currentPasswordField('currentPassword'), newPasswordField('newPassword'), validate],
  deleteMe: [currentPasswordField('password'), validate],
  // Nur Felder, die ein Benutzer selbst ändern darf. Rolle, Sperre usw. werden im Controller ignoriert.
  updateMe: [
    nameField('firstName', 'Vorname', { optional: true }),
    nameField('lastName', 'Nachname', { optional: true }),
    body('userType').optional().isIn(USER_TYPES).withMessage('Ungültiger Kontotyp.'),
    body('businessName').optional({ values: 'null' }).isString().withMessage('Ungültiger Firmenname.').bail()
      .trim().isLength({ max: 100 }).withMessage('Firmenname darf höchstens 100 Zeichen lang sein.'),
    phoneField('phone'),
    ...locationFields,
    validate,
  ],
};

const adminValidators = {
  listUsers: [
    ...paginationQuery({ maxLimit: 100 }),
    singleQuery('search').trim().isLength({ max: 100 }).withMessage('Suchbegriff zu lang.'),
    validate,
  ],
  userId: [
    param('id').isString().trim().notEmpty().isLength({ max: 128 }),
    validate,
  ],
  updateUser: [
    param('id').isString().trim().notEmpty().isLength({ max: 128 }),
    body('isBlocked').optional().isBoolean({ strict: true }).withMessage('isBlocked muss true oder false sein.'),
    body('isBusinessVerified').optional().isBoolean({ strict: true }).withMessage('isBusinessVerified muss true oder false sein.'),
    body('userType').optional().isIn(USER_TYPES).withMessage('Ungültiger Kontotyp.'),
    validate,
  ],
};

module.exports = {
  authValidators, listingValidators, contactValidators, userValidators, adminValidators, adminListingValidators,
};
