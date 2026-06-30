const { body, param, query, validationResult } = require('express-validator');
const { CANTON_CODES } = require('../utils/cantons');

const VALID_FULFILLMENT_RENTAL = ['pickup', 'delivery', 'by_agreement'];
const VALID_FULFILLMENT_SERVICE = ['onsite', 'remote', 'by_agreement'];
const ALL_FULFILLMENT = [...new Set([...VALID_FULFILLMENT_RENTAL, ...VALID_FULFILLMENT_SERVICE])];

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
    body('firstName').trim().notEmpty().withMessage('Vorname ist erforderlich.').isLength({ max: 50 }),
    body('lastName').trim().notEmpty().withMessage('Nachname ist erforderlich.').isLength({ max: 50 }),
    body('userType').optional().isIn(['private', 'business']).withMessage('Ungültiger Benutzertyp.'),
    body('businessName').optional().trim().isLength({ max: 100 }),
    body('phone').optional().trim().isMobilePhone().withMessage('Ungültige Telefonnummer.'),
    // location als Objekt { city?, canton? } oder weggelassen
    body('location.city').optional().trim().isLength({ max: 100 }),
    body('location.canton')
      .optional()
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
  resetPassword: [
    body('token').notEmpty().withMessage('Token fehlt.'),
    body('password')
      .isLength({ min: 8 }).withMessage('Passwort muss mindestens 8 Zeichen lang sein.')
      .matches(/[A-Z]/).withMessage('Passwort muss mindestens einen Grossbuchstaben enthalten.')
      .matches(/[0-9]/).withMessage('Passwort muss mindestens eine Zahl enthalten.'),
    validate,
  ],
};

const listingValidators = {
  create: [
    body('title').trim().notEmpty().withMessage('Titel ist erforderlich.').isLength({ max: 100 }),
    body('description').trim().notEmpty().withMessage('Beschreibung ist erforderlich.').isLength({ max: 2000 }),
    body('type').isIn(['service', 'rental']).withMessage('Ungültiger Typ.'),
    body('category').trim().notEmpty().withMessage('Kategorie ist erforderlich.'),
    body('price').optional().isNumeric().withMessage('Preis muss eine Zahl sein.'),
    body('priceType').optional().isIn(['hourly', 'daily', 'weekly', 'fixed', 'negotiable']),
    body('contactEmail').isEmail().normalizeEmail().withMessage('Gültige Kontakt-E-Mail erforderlich.'),
    body('contactPhone').optional().trim().isLength({ max: 30 }),
    body('images').optional().isArray({ max: 5 }).withMessage('Maximal 5 Bilder erlaubt.'),
    // Neue Standort- und Verfügbarkeitsfelder
    body('availableInCantons')
      .isArray({ min: 1 })
      .withMessage('Mindestens ein Kanton muss ausgewählt werden.'),
    body('availableInCantons.*')
      .isIn(CANTON_CODES)
      .withMessage('Ungültiger Kanton in availableInCantons.'),
    body('fulfillmentType')
      .notEmpty().withMessage('Abwicklungsart ist erforderlich.')
      .isIn(ALL_FULFILLMENT).withMessage('Ungültige Abwicklungsart.')
      .custom((value, { req }) => {
        const type = req.body.type;
        if (type === 'rental' && !VALID_FULFILLMENT_RENTAL.includes(value)) {
          throw new Error('Ungültige Abwicklungsart für Vermietung.');
        }
        if (type === 'service' && !VALID_FULFILLMENT_SERVICE.includes(value)) {
          throw new Error('Ungültige Durchführungsart für Dienstleistung.');
        }
        return true;
      }),
    validate,
  ],
  update: [
    param('id').notEmpty(),
    body('title').optional().trim().isLength({ max: 100 }),
    body('description').optional().trim().isLength({ max: 2000 }),
    body('type').optional().isIn(['service', 'rental']),
    body('price').optional().isNumeric(),
    body('priceType').optional().isIn(['hourly', 'daily', 'weekly', 'fixed', 'negotiable']),
    body('status').optional().isIn(['active', 'inactive']),
    body('availableInCantons')
      .optional()
      .isArray({ min: 1 })
      .withMessage('Mindestens ein Kanton muss ausgewählt werden.'),
    body('availableInCantons.*')
      .optional()
      .isIn(CANTON_CODES)
      .withMessage('Ungültiger Kanton in availableInCantons.'),
    body('fulfillmentType')
      .optional()
      .isIn(ALL_FULFILLMENT)
      .withMessage('Ungültige Abwicklungsart.'),
    validate,
  ],
};

const contactValidators = {
  send: [
    body('senderName').trim().notEmpty().withMessage('Name ist erforderlich.').isLength({ max: 100 }),
    body('senderEmail').isEmail().normalizeEmail().withMessage('Gültige E-Mail erforderlich.'),
    body('message').trim().notEmpty().withMessage('Nachricht ist erforderlich.').isLength({ max: 1000 }),
    validate,
  ],
};

module.exports = { authValidators, listingValidators, contactValidators };
