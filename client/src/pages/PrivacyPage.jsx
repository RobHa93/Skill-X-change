import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { OPERATOR, LEGAL_UPDATED, isPlaceholder } from '../config/site'

// ENTWURF – beschreibt die tatsächliche Datenbearbeitung von skillXchange.
// Vor dem Go-live rechtlich prüfen lassen (siehe docs/RECHTLICHES.md).
export default function PrivacyPage() {
  const operatorIncomplete = [OPERATOR.name, OPERATOR.street, OPERATOR.city].some(isPlaceholder)

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <Link to="/" className="inline-flex items-center gap-2 text-primary-700 text-sm font-medium mb-8 hover:text-primary-800">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />Zurück zur Startseite
      </Link>
      <div className="card p-6 sm:p-10 legal">
        <h1 className="text-3xl text-ink mb-2">Datenschutzerklärung</h1>
        <p className="text-sm text-gray-600">Stand: {LEGAL_UPDATED} · Entwurf, rechtliche Prüfung ausstehend</p>

        <h2>1. Verantwortliche Stelle</h2>
        <p>
          Verantwortlich für die Bearbeitung von Personendaten auf skillXchange ist {OPERATOR.name},{' '}
          {OPERATOR.street}, {OPERATOR.city}, {OPERATOR.country}. Kontakt:{' '}
          <a href={`mailto:${OPERATOR.email}`} className="text-primary-700 underline">{OPERATOR.email}</a>
          {operatorIncomplete && <span className="text-amber-800"> (Angaben folgen)</span>}
        </p>
        <p>Diese Erklärung richtet sich nach dem Schweizer Datenschutzgesetz (DSG).</p>

        <h2>2. Welche Daten wir bearbeiten</h2>
        <ul>
          <li><strong>Konto:</strong> Vor- und Nachname, E-Mail-Adresse, Kanton, optional Wohnort, Telefonnummer und Firmenname, Kontotyp (privat/gewerblich), Passwort (nur als Hash gespeichert).</li>
          <li><strong>Inserate:</strong> Titel, Beschreibung, Preis, Kategorie, Verfügbarkeit (Kantone), optional Telefonnummer und Bilder.</li>
          <li><strong>Kontaktanfragen:</strong> Name und E-Mail-Adresse der anfragenden Person sowie die Nachricht.</li>
          <li><strong>Technische Daten:</strong> Zur Abwehr von Missbrauch wird die IP-Adresse kurzzeitig im Arbeitsspeicher gezählt (Begrenzung der Anfragen, höchstens eine Stunde). Unsere eigenen Server-Protokolle enthalten keine IP-Adressen. Die Hosting-Anbieter können technisch bedingt eigene Zugriffsprotokolle führen.</li>
        </ul>

        <h2>3. Zwecke</h2>
        <ul>
          <li>Bereitstellung der Plattform und deines Kontos</li>
          <li>Veröffentlichung deiner Inserate</li>
          <li>Weiterleitung von Kontaktanfragen per E-Mail an Anbieterinnen und Anbieter</li>
          <li>Bestätigung der E-Mail-Adresse und Zurücksetzen des Passworts</li>
          <li>Sicherheit, Missbrauchsabwehr und Moderation</li>
        </ul>

        <h2>4. Was öffentlich sichtbar ist</h2>
        <p>
          In Inseraten erscheinen dein Vorname mit dem Anfangsbuchstaben des Nachnamens (bzw. der Firmenname),
          dein Kanton sowie – falls angegeben – die Telefonnummer des Inserats. Nachname, Wohnort und
          E-Mail-Adresse werden nicht veröffentlicht. Antworten auf Kontaktanfragen gehen direkt per E-Mail
          zwischen den Beteiligten.
        </p>

        <h2>5. Empfänger und Speicherort</h2>
        <ul>
          <li><strong>Google (Firebase Firestore und Cloud Storage):</strong> Datenbank und Bilder. Speicherort: <mark className="bg-amber-100 text-amber-900 rounded px-1">[Region eintragen, z. B. Zürich]</mark>.</li>
          <li><strong>Hostpoint AG, Schweiz:</strong> Webhosting der Website und E-Mail-Versand.</li>
          <li><strong>Betrieb des Servers:</strong> <mark className="bg-amber-100 text-amber-900 rounded px-1">[Anbieter und Land eintragen]</mark>.</li>
        </ul>
        <p>
          Eine Bekanntgabe ins Ausland kann erfolgen, wenn ein Anbieter Daten ausserhalb der Schweiz bearbeitet.
          In diesem Fall stützen wir uns auf die gesetzlich vorgesehenen Garantien.
        </p>

        <h2>6. Aufbewahrung und Löschung</h2>
        <ul>
          <li>Konto und Inserate: bis du sie löschst. Du kannst dein Konto jederzeit im Profil selbst löschen; dabei werden Konto, Inserate, Bilder und erhaltene Kontaktanfragen entfernt.</li>
          <li>Gelöschte Inserate: endgültig nach 30 Tagen.</li>
          <li>Kontaktanfragen: Kopie wird nach 90 Tagen gelöscht.</li>
          <li>Nie bestätigte Konten ohne Inserate: nach 30 Tagen.</li>
          <li>Links für Passwort-Reset und E-Mail-Bestätigung: nach Ablauf bzw. Verwendung.</li>
          <li>Datensicherungen werden nach höchstens <mark className="bg-amber-100 text-amber-900 rounded px-1">[Frist eintragen]</mark> überschrieben.</li>
        </ul>

        <h2>7. Cookies und Tracking</h2>
        <p>
          Wir verwenden keine Tracking- oder Werbe-Cookies und keine Analyse-Dienste. Nach dem Login wird ein
          Sitzungstoken im lokalen Speicher deines Browsers abgelegt; es wird beim Logout entfernt.
          Schriften werden von unserem eigenen Server geladen, nicht von Drittanbietern.
        </p>

        <h2>8. Deine Rechte</h2>
        <p>
          Du kannst Auskunft über deine Daten verlangen, ihre Berichtigung oder Löschung beantragen und der
          Bearbeitung widersprechen. Viele Angaben kannst du im Profil selbst ändern oder löschen. Für Anfragen
          schreibe an <a href={`mailto:${OPERATOR.email}`} className="text-primary-700 underline">{OPERATOR.email}</a>.
          Du hast zudem das Recht, dich an den Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB) zu wenden.
        </p>

        <h2>9. Änderungen</h2>
        <p>Wir passen diese Erklärung an, wenn sich die Plattform ändert. Es gilt die jeweils hier veröffentlichte Fassung.</p>
      </div>
    </div>
  )
}
