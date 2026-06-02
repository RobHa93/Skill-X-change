import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <Link to="/" className="inline-flex items-center gap-2 text-primary-600 text-sm font-medium mb-8 hover:text-primary-700">
        <ArrowLeft className="h-4 w-4" />Zurück zur Startseite
      </Link>
      <div className="card p-8 prose prose-gray max-w-none">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Allgemeine Geschäftsbedingungen (AGB)</h1>
        <p className="text-sm text-gray-400 mb-8">Stand: {new Date().getFullYear()} – Platzhalter, noch nicht rechtskräftig</p>

        <h2>1. Geltungsbereich</h2>
        <p>Diese Allgemeinen Geschäftsbedingungen gelten für die Nutzung der Plattform skillXchange. Durch die Registrierung und Nutzung der Plattform akzeptiert der Nutzer diese AGB.</p>

        <h2>2. Leistungen der Plattform</h2>
        <p>skillXchange ist eine Vermittlungsplattform. Die Plattform ermöglicht Nutzern das Erstellen und Auffinden von Inseraten für Dienstleistungen und Vermietungen. <strong>skillXchange ist kein Vertragspartner bei Transaktionen zwischen Nutzern.</strong></p>

        <h2>3. Keine Zahlungsabwicklung</h2>
        <p>skillXchange wickelt keine Zahlungen zwischen Nutzern ab. Alle finanziellen Transaktionen erfolgen ausschliesslich direkt zwischen Anbieter und Interessent. Die Plattform übernimmt keinerlei Haftung für die ordnungsgemässe Abwicklung von Transaktionen.</p>

        <h2>4. Nutzerpflichten</h2>
        <ul>
          <li>Nutzer müssen korrekte Angaben machen.</li>
          <li>Inserate müssen den tatsächlichen Angeboten entsprechen.</li>
          <li>Keine illegalen Angebote oder irreführenden Beschreibungen.</li>
          <li>Nutzer sind selbst für die Einhaltung gesetzlicher Vorschriften verantwortlich.</li>
        </ul>

        <h2>5. Haftungsausschluss</h2>
        <p>skillXchange übernimmt keine Garantie für die Qualität oder Verfügbarkeit von Inseraten. Die Plattform haftet nicht für Schäden, die durch die direkte Abwicklung zwischen Nutzern entstehen.</p>

        <h2>6. Änderungen</h2>
        <p>skillXchange behält sich das Recht vor, diese AGB jederzeit zu ändern. Nutzer werden über wesentliche Änderungen informiert.</p>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mt-8">
          <p className="text-sm text-amber-800 font-medium">⚠️ Hinweis: Diese AGB sind ein Platzhalter und noch nicht von einem Rechtsanwalt geprüft. Vor dem produktiven Einsatz der Plattform ist eine rechtliche Überprüfung erforderlich.</p>
        </div>
      </div>
    </div>
  )
}
