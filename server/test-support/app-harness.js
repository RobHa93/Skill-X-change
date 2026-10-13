// Startet die echte Express-App mit Fake-Firestore und Fake-Mailer.
const path = require('path');
const { createFakeFirestore } = require('./fake-firestore');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-only-for-automated-tests';
process.env.FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
process.env.NODE_ENV = 'test';

const SRC = path.join(__dirname, '..', 'src');
const db = createFakeFirestore();
const sentMails = [];
const mailControl = { failNext: 0 };

require.cache[require.resolve(path.join(SRC, 'config', 'firebase.js'))] = {
  exports: { getDb: () => db, initFirebase() {} },
};
require.cache[require.resolve(path.join(SRC, 'config', 'mailer.js'))] = {
  exports: {
    sendMail: async mail => {
      if (mailControl.failNext > 0) {
        mailControl.failNext -= 1;
        throw new Error('SMTP nicht erreichbar (simuliert)');
      }
      sentMails.push(mail);
      return {};
    },
  },
};

// Fake-Bucket für Firebase Storage
const storedFiles = new Map();
const storageControl = { enabled: true };
const fakeBucket = {
  name: 'test-bucket',
  file(filePath) {
    return {
      async save(buffer, options) { storedFiles.set(filePath, { buffer, options }); },
      async delete() { storedFiles.delete(filePath); },
    };
  },
  async deleteFiles({ prefix }) {
    for (const key of [...storedFiles.keys()]) if (key.startsWith(prefix)) storedFiles.delete(key);
  },
};
require.cache[require.resolve(path.join(SRC, 'config', 'storage.js'))] = {
  exports: { getBucket: () => (storageControl.enabled ? fakeBucket : null) },
};

const app = require(path.join(SRC, 'app.js'));

async function startServer() {
  const server = app.listen(0);
  await new Promise(resolve => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}/api`;

  async function request(method, url, { body, token } = {}) {
    const res = await fetch(base + url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const json = await res.json().catch(() => null);
    return { status: res.status, body: json };
  }

  return { server, base, request, close: () => new Promise(resolve => server.close(resolve)) };
}

const VALID_PASSWORD = 'Passwort123';

// Registriert über die echte API. Standardmässig wird die E-Mail danach als bestätigt markiert
// (wie nach Klick auf den Bestätigungslink); mit { verified: false } bleibt das Konto unbestätigt.
async function registerUser(request, overrides = {}, { verified = true } = {}) {
  const email = overrides.email || `user-${Math.random().toString(36).slice(2)}@example.ch`;
  const res = await request('POST', '/auth/register', {
    body: { email, password: VALID_PASSWORD, firstName: 'Test', lastName: 'User', ...overrides },
  });
  if (res.status !== 201) throw new Error(`Registrierung fehlgeschlagen: ${res.status} ${JSON.stringify(res.body)}`);
  if (verified) db._seed('users', res.body.user.id, { ...db._read('users', res.body.user.id), emailVerified: true });
  return { ...res.body, email };
}

// Legt einen Admin direkt in der DB an (wie es das Migrationsskript bzw. die Konsole tut).
async function createAdmin(request, { legacy = false } = {}) {
  const user = await registerUser(request);
  db._seed('users', user.user.id, {
    ...db._read('users', user.user.id),
    ...(legacy ? { userType: 'admin' } : { role: 'admin' }),
  });
  const login = await request('POST', '/auth/login', { body: { email: user.email, password: VALID_PASSWORD } });
  return { ...login.body, email: user.email };
}

module.exports = { db, sentMails, mailControl, storedFiles, storageControl, startServer, registerUser, createAdmin, VALID_PASSWORD };
