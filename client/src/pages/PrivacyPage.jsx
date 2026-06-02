import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <Link to="/" className="inline-flex items-center gap-2 text-primary-600 text-sm font-medium mb-8 hover:text-primary-700">
        <ArrowLeft className="h-4 w-4" />Zurück zur Startseite
      </Link>
      <div className="card p-8 prose prose-gray max-w-none">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Datenschutzerklärung</h1>
        <p className="text-sm text-gray-400 mb-8">Stand: {new Date().getFullYear()} – Platzhalter, noch nicht rechtskräftig</p>

        <h2>1. Verantwortliche Stelle</h2>
        <p>skillXchange ist verantwortlich für die Verarbeitung personenbezogener Daten auf dieser Plattform.</p>

        <h2>2. Erhobene Daten</h2>
        <p>Folgende Daten werden erhoben:</p>
        <ul>
          <li>Registrierungsdaten: Name, E-Mail-Adresse, Standort, optionale Telefonnummer</li>
          <li>Insertsdaten: Titel, Beschreibung, Preis, Standort</li>
          <li>Kontaktanfragen: Name, E-Mail, Nachricht</li>
          <li>Technische Daten: IP-Adresse (temporär), Browsertyp</li>
        </ul>

        <h2>3. Verwendung der Daten</h2>
        <ul>
          <li>Bereitstellung der Plattformdienste</li>
          <li>Vermittlung von Kontakten zwischen Nutzern</li>
          <li>Sicherheit und Missbrauchsprävention</li>
          <li>E-Mail-Benachrichtigungen (Kontaktanfragen, Passwort-Reset)</li>
        </ul>

        <h2>4. Datenspeicherung</h2>
        <p>Daten werden in Firebase/Firestore gespeichert. Die Datenspeicherung erfolgt verschlüsselt. Passwörter werden gehasht und niemals im Klartext gespeichert.</p>

        <h2>5. Weitergabe an Dritte</h2>
        <p>Daten werden nicht an Dritte weitergegeben, ausser an:</p>
        <ul>
          <li>Firebase (Google) als Infrastrukturanbieter</li>
          <li>E-Mail-Versanddienstleister für Transaktions-E-Mails</li>
        </ul>

        <h2>6. Rechte der Nutzer</h2>
        <p>Nutzer haben das Recht auf Auskunft, Berichtigung und Löschung ihrer Daten. Anfragen können über die Plattform oder per E-Mail gestellt werden.</p>

        <h2>7. Cookies</h2>
        <p>Die Plattform verwendet keine Tracking-Cookies. Zur Authentifizierung wird ein JWT-Token im localStorage des Browsers gespeichert.</p>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mt-8">
          <p className="text-sm text-amber-800 font-medium">⚠️ Hinweis: Diese Datenschutzerklärung ist ein Platzhalter und noch nicht von einem Datenschutzexperten geprüft. Vor dem produktiven Einsatz der Plattform ist eine Überprüfung gemäss DSG (Schweiz) / DSGVO (EU) erforderlich.</p>
        </div>
      </div>
    </div>
  )
}
