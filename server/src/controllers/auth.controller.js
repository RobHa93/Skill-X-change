const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');
const { getDb } = require('../config/firebase');
const { sendMail } = require('../config/mailer');
const { CANTON_CODES } = require('../utils/cantons');

const SALT_ROUNDS = 12;
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const RESET_TOKEN_EXPIRES_MINUTES = 30;

// ─── Helpers ─────────────────────────────────────────────────────────────────

// Das Token enthält bewusst keine Rolle: Berechtigungen werden pro Request aus der DB gelesen.
// tv (tokenVersion) erlaubt es, alle bestehenden Sitzungen eines Benutzers zu beenden.
function signToken(user) {
  return jwt.sign({ userId: user.id, tv: user.tokenVersion ?? 0 }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function safeUser(user) {
  const { passwordHash, ...rest } = user;
  return rest;
}

// ─── Register ────────────────────────────────────────────────────────────────

async function register(req, res, next) {
  try {
    const { email, password, firstName, lastName, userType, businessName, phone } = req.body;
    // location als Objekt { city?, canton? } – nie als plain String speichern
    const rawLocation = req.body.location;
    const location = rawLocation && typeof rawLocation === 'object'
      ? {
          city: typeof rawLocation.city === 'string' ? rawLocation.city.trim().slice(0, 100) : '',
          canton: CANTON_CODES.includes(rawLocation.canton) ? rawLocation.canton : '',
        }
      : null;

    const db = getDb();
    const usersRef = db.collection('users');

    // Check duplicate email (case-insensitive)
    const existing = await usersRef.where('email', '==', email.toLowerCase()).limit(1).get();
    if (!existing.empty) {
      return res.status(409).json({ error: 'Diese E-Mail-Adresse ist bereits registriert.' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const id = uuidv4();
    const now = new Date().toISOString();

    const newUser = {
      id,
      email: email.toLowerCase(),
      passwordHash,
      firstName,
      lastName,
      displayName: `${firstName} ${lastName}`,
      userType: userType || 'private',
      role: 'user',
      tokenVersion: 0,
      businessName: businessName || null,
      isBusinessVerified: false,
      phone: phone || null,
      location: location || null,
      isBlocked: false,
      createdAt: now,
      updatedAt: now,
    };

    await usersRef.doc(id).set(newUser);

    const token = signToken(newUser);

    return res.status(201).json({ token, user: safeUser(newUser) });
  } catch (err) {
    next(err);
  }
}

// ─── Login ───────────────────────────────────────────────────────────────────

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const db = getDb();

    const snapshot = await db.collection('users').where('email', '==', email.toLowerCase()).limit(1).get();
    if (snapshot.empty) {
      return res.status(401).json({ error: 'Ungültige Anmeldedaten.' });
    }

    const userDoc = snapshot.docs[0];
    const user = userDoc.data();

    if (user.isBlocked) {
      return res.status(403).json({ error: 'Ihr Konto wurde gesperrt. Bitte kontaktieren Sie den Support.' });
    }

    const passwordMatch = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Ungültige Anmeldedaten.' });
    }

    const token = signToken(user);

    return res.json({ token, user: safeUser(user) });
  } catch (err) {
    next(err);
  }
}

// ─── Me ──────────────────────────────────────────────────────────────────────

function me(req, res) {
  // authenticate hat den Benutzer bereits geladen und geprüft
  return res.json({ user: req.currentUser });
}

// ─── Logout ──────────────────────────────────────────────────────────────────

function logout(_req, res) {
  // Stateless JWT — client is responsible for removing the token
  return res.json({ message: 'Erfolgreich abgemeldet.' });
}

// ─── Forgot Password ─────────────────────────────────────────────────────────

async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    const db = getDb();

    const snapshot = await db.collection('users').where('email', '==', email.toLowerCase()).limit(1).get();

    // Always respond success to prevent user enumeration
    if (snapshot.empty) {
      return res.json({ message: 'Falls ein Konto mit dieser E-Mail existiert, erhalten Sie eine Reset-E-Mail.' });
    }

    const user = snapshot.docs[0].data();

    // Invalidate old unused tokens
    const oldTokens = await db.collection('passwordResetTokens')
      .where('userId', '==', user.id)
      .where('used', '==', false)
      .get();
    const batch = db.batch();
    oldTokens.forEach(doc => batch.update(doc.ref, { used: true }));
    await batch.commit();

    // Generate a secure random token
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + RESET_TOKEN_EXPIRES_MINUTES * 60 * 1000).toISOString();
    const tokenId = uuidv4();

    await db.collection('passwordResetTokens').doc(tokenId).set({
      id: tokenId,
      userId: user.id,
      tokenHash,
      expiresAt,
      used: false,
      createdAt: new Date().toISOString(),
    });

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${rawToken}`;

    await sendMail({
      to: user.email,
      subject: 'Passwort zurücksetzen – SkillXchange',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Passwort zurücksetzen</h2>
          <p>Hallo ${user.firstName},</p>
          <p>Sie haben eine Anfrage zum Zurücksetzen Ihres Passworts gestellt. Klicken Sie auf den folgenden Link:</p>
          <p>
            <a href="${resetUrl}" style="display:inline-block;padding:12px 24px;background:#4f46e5;color:#fff;text-decoration:none;border-radius:6px;">
              Passwort zurücksetzen
            </a>
          </p>
          <p>Dieser Link ist ${RESET_TOKEN_EXPIRES_MINUTES} Minuten gültig und kann nur einmal verwendet werden.</p>
          <p>Falls Sie diese Anfrage nicht gestellt haben, können Sie diese E-Mail ignorieren.</p>
          <hr>
          <p style="font-size:12px;color:#666;">skillXchange – Plattform für Dienstleistungen und Vermietungen</p>
        </div>
      `,
    });

    return res.json({ message: 'Falls ein Konto mit dieser E-Mail existiert, erhalten Sie eine Reset-E-Mail.' });
  } catch (err) {
    next(err);
  }
}

// ─── Reset Password ──────────────────────────────────────────────────────────

async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body;
    const db = getDb();

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const snapshot = await db.collection('passwordResetTokens')
      .where('tokenHash', '==', tokenHash)
      .where('used', '==', false)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return res.status(400).json({ error: 'Ungültiger oder abgelaufener Reset-Link.' });
    }

    const tokenDoc = snapshot.docs[0];
    const tokenData = tokenDoc.data();

    if (new Date(tokenData.expiresAt) < new Date()) {
      await tokenDoc.ref.update({ used: true });
      return res.status(400).json({ error: 'Der Reset-Link ist abgelaufen. Bitte fordern Sie einen neuen an.' });
    }

    const userRef = db.collection('users').doc(tokenData.userId);
    const userDoc = await userRef.get();

    // Token zuerst entwerten, damit ein Link nicht zweimal verwendet werden kann
    await tokenDoc.ref.update({ used: true });

    if (!userDoc.exists) {
      return res.status(400).json({ error: 'Ungültiger oder abgelaufener Reset-Link.' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // tokenVersion erhöhen: alle bisherigen Sitzungen werden ungültig
    await userRef.update({
      passwordHash,
      tokenVersion: (userDoc.data().tokenVersion ?? 0) + 1,
      updatedAt: new Date().toISOString(),
    });

    return res.json({ message: 'Passwort erfolgreich zurückgesetzt. Sie können sich jetzt einloggen.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, logout, me, forgotPassword, resetPassword };
