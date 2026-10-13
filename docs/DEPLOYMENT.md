# skillXchange – Deployment und Betrieb

Stand: Oktober 2026. Diese Anleitung beschreibt den Weg in eine **kontrollierte Beta**.
Schritte, die vom gewählten Anbieter abhängen oder die ich nicht selbst prüfen konnte, sind mit
**⚠ prüfen** markiert.

---

## 1. Architektur

```
Browser
  │
  ├─► https://www.skillxchange.ch      Frontend (React, statische Dateien)   → Hostpoint-Webhosting
  │
  └─► https://api.skillxchange.ch      Backend (Node.js 22, Express)          → Infomaniak oder Google Cloud Run
          │
          ├─► Firestore                Datenbank                               → Google Firebase (Blaze-Plan)
          ├─► Cloud Storage            Inseratsbilder                          → Google Firebase (Blaze-Plan)
          └─► asmtp.mail.hostpoint.ch  E-Mail-Versand                          → Hostpoint
```

- Der Browser spricht **nie direkt** mit Firestore oder Storage. Alle Zugriffe laufen über das Backend
  (Firebase Admin SDK). Die Firebase-Regeln sperren deshalb jeden direkten Zugriff (`firebase/*.rules`).
- Bilder werden über Download-Token-URLs aus Firebase Storage ausgeliefert.

### Geschätzte Kosten (Beta)

| Posten | Anbieter | Kosten |
|---|---|---|
| Domain + Webhosting + E-Mail | Hostpoint | bestehendes Paket |
| Backend | Infomaniak Node.js | ca. CHF 11/Monat ⚠ prüfen |
| Backend (Alternative) | Google Cloud Run, Region Zürich | bei Beta-Nutzung voraussichtlich im Gratiskontingent ⚠ prüfen |
| Firestore | Firebase Blaze | im Gratiskontingent (50 000 Lesezugriffe/Tag) |
| Bilder | Firebase Storage (Blaze) | Rappenbereich pro Monat |
| Monitoring | UptimeRobot (Free) | CHF 0 |

Seit dem 3. Februar 2026 verlangt Firebase für Cloud Storage den **Blaze-Plan** (Kreditkarte).
Ein Budget in der Google Cloud **warnt nur, es stoppt nicht**. Eine Limite auf der Kreditkarte ist
eine sinnvolle zusätzliche Absicherung.

---

## 2. Firebase vorbereiten

1. **Blaze-Plan aktivieren** (Firebase Console → Zahnrad → Nutzung und Abrechnung).
2. **Budget-Warnung** anlegen: Google Cloud Console → Abrechnung → Budgets und Benachrichtigungen,
   z. B. CHF 5 mit Warnungen bei 50 %, 90 % und 100 %.
3. **Region prüfen**: Firebase Console → Firestore → Daten → Standort. Ideal ist `europe-west6`
   (Zürich). Der Standort lässt sich nachträglich **nicht ändern**. Liegt er ausserhalb Europas,
   ist jetzt (wenig Daten) der beste Zeitpunkt für ein neues Projekt. Den Standort in der
   Datenschutzerklärung nennen.
4. **Storage aktivieren** (Firebase Console → Storage), wenn möglich in derselben Region.
   Den Bucket-Namen (z. B. `projekt-id.firebasestorage.app`) als `FIREBASE_STORAGE_BUCKET` eintragen.
5. **Regeln deployen** (sperren direkten Zugriff, das Backend ist nicht betroffen):

   ```bash
   cd firebase
   npx firebase-tools login
   npx firebase-tools deploy --only firestore:rules,firestore:indexes,storage --project <PROJEKT-ID>
   ```

6. **Eigenes Dienstkonto mit minimalen Rechten** (empfohlen statt des Standardkontos
   `firebase-adminsdk`, das sehr weitreichende Rechte hat):
   Google Cloud Console → IAM → Dienstkonten → neues Konto `skillxchange-api` mit den Rollen
   **Cloud Datastore User** und **Storage Object Admin** (nur auf den Bild-Bucket).
   Schlüssel als JSON erzeugen und daraus `FIREBASE_CLIENT_EMAIL` und `FIREBASE_PRIVATE_KEY`
   übernehmen. ⚠ prüfen: nach dem Wechsel einmal Bild-Upload und Login testen.
7. **Automatische Backups** einrichten (Blaze nötig, Kosten im Rappenbereich) ⚠ prüfen:

   ```bash
   gcloud firestore backups schedules create --database='(default)' --recurrence=daily --retention=7d
   ```

   Zusätzlich lässt sich jederzeit ein lokaler Export ziehen (siehe Abschnitt 7).

---

## 3. Backend (api.skillxchange.ch)

Der Server ist anbieterneutral: eine normale Node.js-App.

- **Node.js 22** oder neuer
- Installation: `cd server && npm ci --omit=dev`
- Start: `npm start` (lauscht auf `PORT`)
- Health-Checks: `GET /api/health` (Prozess läuft), `GET /api/health/ready` (inkl. Datenbank)

### Umgebungsvariablen (Produktion)

| Variable | Wert |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | vom Anbieter vorgegeben |
| `TRUST_PROXY` | `1` (hinter dem Proxy des Anbieters) |
| `JWT_SECRET` | **neu erzeugen**, mind. 32 Zeichen: `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` |
| `JWT_EXPIRES_IN` | `7d` |
| `FRONTEND_URL` | `https://www.skillxchange.ch` |
| `FIREBASE_PROJECT_ID` / `FIREBASE_CLIENT_EMAIL` / `FIREBASE_PRIVATE_KEY` | aus dem Dienstkonto (Schritt 2.6) |
| `FIREBASE_STORAGE_BUCKET` | Bucket-Name |
| `SMTP_HOST` | `asmtp.mail.hostpoint.ch` |
| `SMTP_PORT` | `587` |
| `SMTP_USER` / `SMTP_PASS` | Postfach, z. B. `noreply@skillxchange.ch` |
| `EMAIL_FROM` | `noreply@skillxchange.ch` |
| `ADMIN_EMAIL` | deine Adresse |

Der Server startet nicht, wenn Pflichtwerte fehlen oder ungültig sind, und nennt dann den Grund.
**Das lokale `JWT_SECRET` nicht für die Produktion wiederverwenden.**

### Variante A: Infomaniak (Node.js-Hosting) ⚠ prüfen

1. Node.js-Site anlegen, Node-Version 22 wählen.
2. Repository-Ordner `server/` hochladen (oder per Git), `npm ci --omit=dev` ausführen.
3. Startbefehl `npm start`, Umgebungsvariablen im Panel setzen.
4. Domain `api.skillxchange.ch` verknüpfen und SSL-Zertifikat aktivieren.
5. Bei Hostpoint im DNS für `api` den von Infomaniak angegebenen Eintrag (A oder CNAME) setzen.

### Variante B: Google Cloud Run (Region Zürich) ⚠ prüfen

```bash
cd server
gcloud run deploy skillxchange-api --source . --region europe-west6 --allow-unauthenticated
```

Umgebungsvariablen in der Cloud Run Console setzen, geheime Werte (`JWT_SECRET`, `FIREBASE_PRIVATE_KEY`,
`SMTP_PASS`) besser über Secret Manager. Für `api.skillxchange.ch` die Domainzuordnung von Cloud Run
bzw. Firebase Hosting verwenden. Falls nur die `*.run.app`-Adresse genutzt wird: `VITE_API_URL` und
`connect-src` in `client/public/.htaccess` anpassen.

---

## 4. Frontend (www.skillxchange.ch auf Hostpoint)

1. Prüfen, dass `client/.env.production` auf die richtige API zeigt (`VITE_API_URL`).
2. Bauen:

   ```bash
   cd client
   npm ci
   npm run build
   ```

3. **Inhalt** von `client/dist/` (inkl. der versteckten Datei `.htaccess`) per SFTP in das
   Web-Verzeichnis von `www.skillxchange.ch` hochladen. Der Ordner `dist` selbst wird nicht hochgeladen.
4. Im Hostpoint Control Panel **SSL (Let's Encrypt)** für `skillxchange.ch` und `www.skillxchange.ch`
   aktivieren.
5. Kontrolle:

   ```bash
   curl -I https://www.skillxchange.ch/listings          # 200, Content-Security-Policy vorhanden
   curl -I http://skillxchange.ch                         # 301 → https://www.skillxchange.ch/
   ```

   ⚠ prüfen: Die `.htaccess` nutzt `mod_rewrite` und `mod_headers`. Falls Header fehlen,
   bei Hostpoint nachfragen, ob diese Module aktiv sind.

Die Schriften sind selbst gehostet; es werden keine Google Fonts geladen.

---

## 5. E-Mail (Zustellbarkeit)

DNS-Einträge im Hostpoint Control Panel für `skillxchange.ch`:

| Typ | Name | Wert |
|---|---|---|
| TXT | `@` | `v=spf1 include:spf.mail.hostpoint.ch ~all` ⚠ prüfen (bestehenden SPF-Eintrag ergänzen, nicht doppelt anlegen) |
| TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:dmarc@skillxchange.ch` |

- **DKIM**: Nach Angaben von Drittanbietern signiert Hostpoint ausgehende Mails nicht mit DKIM.
  ⚠ Bei Hostpoint nachfragen. Ohne DKIM landen Mails eher im Spam. Falls das passiert, einen
  Versanddienst mit DKIM verwenden (nur `SMTP_*` ändern, der Code bleibt gleich).
- DMARC zuerst mit `p=none` beobachten, nach einigen Wochen auf `p=quarantine` erhöhen.
- Testen: Registrierung, Passwort-Reset und Kontaktanfrage an Gmail- und Outlook-Adressen schicken
  und den Spam-Ordner prüfen.

---

## 6. Monitoring

- **UptimeRobot** (kostenlos, alle 5 Minuten):
  - `https://api.skillxchange.ch/api/health/ready` (Backend und Datenbank)
  - `https://www.skillxchange.ch` (Frontend)
- **Fehler**: Bei Serverfehlern erhält der Browser eine 8-stellige Fehler-ID. Im Log des
  Backend-Anbieters findest du darunter Route und Stacktrace. Das Zugriffs-Log enthält bewusst
  keine IP-Adressen und keine Suchbegriffe.

---

## 7. Regelmässige Aufgaben

| Aufgabe | Befehl (im Ordner `server/`) | Rhythmus |
|---|---|---|
| Daten mit abgelaufener Frist löschen | `node scripts/cleanup.js --apply` | wöchentlich (Cronjob) |
| Lokales Backup | `node scripts/backup-firestore.js` | monatlich, Datei verschlüsselt ablegen |
| Abhängigkeiten prüfen | `npm audit` (in `server/` und `client/`) | monatlich |
| Rollen-Migration (einmalig) | `node scripts/migrate-roles.js --apply` | vor dem Go-live |

Ohne `--apply` laufen `cleanup.js` und `migrate-roles.js` nur als Probelauf.

---

## 8. Go-live-Checkliste

- [ ] Firestore-Region geprüft und in der Datenschutzerklärung genannt
- [ ] Firebase-Regeln deployt (direkter Zugriff gesperrt)
- [ ] Blaze-Plan, Budget-Warnung, Kreditkarten-Limite
- [ ] Eigenes Dienstkonto mit minimalen Rechten
- [ ] Neues `JWT_SECRET` für Produktion
- [ ] Backend erreichbar: `/api/health/ready` liefert `{"status":"ok","database":"ok"}`
- [ ] Frontend: HTTPS, `www`-Weiterleitung, Security-Header (`curl -I`)
- [ ] SPF/DMARC gesetzt, Testmails kommen nicht im Spam an
- [ ] Rollen-Migration ausgeführt, Admin-Konten geprüft
- [ ] Impressum, Datenschutz und AGB rechtlich geprüft (siehe `docs/RECHTLICHES.md`)
- [ ] Monitoring eingerichtet
- [ ] Cronjob für `cleanup.js --apply`
- [ ] Testkonto: Registrierung → Bestätigung → Inserat mit Bild → Kontaktanfrage → Löschen
