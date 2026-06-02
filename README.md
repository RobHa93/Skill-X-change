# skillXchange

Regionale Plattform für Dienstleistungen und Werkzeug-/Event-Equipment-Vermietung. Verbindet Anbieter und Suchende – ohne Zahlungsabwicklung.

## Tech Stack

| Schicht   | Technologie                                       |
| --------- | ------------------------------------------------- |
| Frontend  | React 18, Vite 5, Tailwind CSS 3, React Router v6 |
| Backend   | Node.js, Express 4, JWT, bcrypt                   |
| Datenbank | Firebase Firestore (NoSQL)                        |
| E-Mail    | Nodemailer (SMTP)                                 |

## Voraussetzungen

- Node.js ≥ 18
- Ein Firebase-Projekt mit aktiviertem Firestore
- Ein SMTP-E-Mail-Konto (z. B. Gmail, Mailgun, etc.)

## Installation

```bash
# 1. Repository klonen
git clone <repo-url>
cd skillxchange

# 2. Backend-Abhängigkeiten installieren
cd server
npm install

# 3. Frontend-Abhängigkeiten installieren
cd ../client
npm install
```

## Firebase einrichten

1. Firebase Console: [console.firebase.google.com](https://console.firebase.google.com)
2. Neues Projekt erstellen oder bestehendes verwenden
3. Firestore in der Konsole aktivieren (Produktions- oder Testmodus)
4. Projekteinstellungen → Service Accounts → Neuen privaten Schlüssel generieren
5. Die JSON-Datei enthält `project_id`, `client_email` und `private_key`

## Umgebungsvariablen

```bash
# Backend konfigurieren
cp server/.env.example server/.env
# server/.env ausfüllen (JWT_SECRET, Firebase-Keys, SMTP-Daten)
```

Pflichtfelder in `server/.env`:

| Variable                | Beschreibung                               |
| ----------------------- | ------------------------------------------ |
| `JWT_SECRET`            | Zufälliger langer String (min. 32 Zeichen) |
| `FIREBASE_PROJECT_ID`   | Firebase Projekt-ID                        |
| `FIREBASE_CLIENT_EMAIL` | Service-Account-E-Mail                     |
| `FIREBASE_PRIVATE_KEY`  | Private Key (mit `\n` als Zeilenumbruch)   |
| `SMTP_HOST`             | SMTP-Server-Hostname                       |
| `SMTP_PORT`             | SMTP-Port (z. B. 587)                      |
| `SMTP_USER`             | SMTP-Benutzername                          |
| `SMTP_PASS`             | SMTP-Passwort                              |
| `EMAIL_FROM`            | Absender-E-Mail-Adresse                    |
| `FRONTEND_URL`          | Frontend-URL (z. B. http://localhost:5173) |
| `ADMIN_EMAIL`           | Empfänger für Admin-Benachrichtigungen     |

## Entwicklung starten

```bash
# Backend starten (Port 5000)
cd server
npm run dev

# Frontend starten (Port 5173) – in neuem Terminal
cd client
npm run dev
```

Frontend läuft auf http://localhost:5173 und proxyt API-Anfragen zu http://localhost:5000.

## API-Übersicht

| Endpunkt                          | Methode | Auth  | Beschreibung                         |
| --------------------------------- | ------- | ----- | ------------------------------------ |
| `/api/auth/register`              | POST    | –     | Registrierung                        |
| `/api/auth/login`                 | POST    | –     | Login, gibt JWT zurück               |
| `/api/auth/me`                    | GET     | JWT   | Eigenes Profil                       |
| `/api/auth/forgot-password`       | POST    | –     | Passwort-Reset-E-Mail senden         |
| `/api/auth/reset-password/:token` | PATCH   | –     | Passwort zurücksetzen                |
| `/api/users/me`                   | GET     | JWT   | Benutzerdaten                        |
| `/api/users/me`                   | PATCH   | JWT   | Benutzerdaten aktualisieren          |
| `/api/users/me/listings`          | GET     | JWT   | Eigene Inserate                      |
| `/api/listings`                   | GET     | –     | Inserate suchen (Filter, Pagination) |
| `/api/listings/:id`               | GET     | –     | Inserat-Detail                       |
| `/api/listings`                   | POST    | JWT   | Inserat erstellen                    |
| `/api/listings/:id`               | PATCH   | JWT   | Inserat bearbeiten (nur Eigentümer)  |
| `/api/listings/:id`               | DELETE  | JWT   | Inserat löschen (nur Eigentümer)     |
| `/api/listings/:id/contact`       | POST    | –     | Kontaktanfrage senden                |
| `/api/admin/users`                | GET     | Admin | Alle Benutzer                        |
| `/api/admin/users/:id`            | PATCH   | Admin | Benutzer bearbeiten/sperren          |
| `/api/admin/listings`             | GET     | Admin | Alle Inserate                        |
| `/api/admin/listings/:id`         | PATCH   | Admin | Inserat bearbeiten / promoten        |

## Sicherheitsfeatures

- Helmet.js (HTTP-Security-Header)
- CORS-Whitelist (nur erlaubte Origins)
- Rate Limiting (global + pro Route)
- bcrypt mit 12 Saltrunden
- JWT mit konfigurierbarer Laufzeit
- Passwort-Reset-Tokens SHA-256-gehasht mit Ablaufzeit
- Input-Validierung via express-validator
- XSS-Schutz via xss-Bibliothek
- Soft-Delete für Inserate
- Admin-Bereich nur für verifizierte Admins

## Erste Schritte nach Installation

1. Backend und Frontend starten
2. Registrieren unter http://localhost:5173/register
3. In Firestore beim Benutzer-Dokument `userType: "admin"` setzen → Admin-Zugang
4. Über `/admin` Benutzer und Inserate verwalten

## Lizenz

Proprietär – alle Rechte vorbehalten.
