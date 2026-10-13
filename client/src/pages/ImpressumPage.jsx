import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { OPERATOR, isPlaceholder } from '../config/site'

function Value({ children }) {
  return isPlaceholder(children)
    ? <mark className="bg-amber-100 text-amber-900 rounded px-1">{children}</mark>
    : children
}

export default function ImpressumPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <Link to="/" className="inline-flex items-center gap-2 text-primary-700 text-sm font-medium mb-8 hover:text-primary-800">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />Zurück zur Startseite
      </Link>
      <div className="card p-6 sm:p-10 legal">
        <h1 className="text-3xl text-ink mb-6">Impressum</h1>

        <h2>Betreiber</h2>
        <p>
          <Value>{OPERATOR.name}</Value><br />
          <Value>{OPERATOR.street}</Value><br />
          <Value>{OPERATOR.city}</Value><br />
          {OPERATOR.country}
        </p>

        <h2>Kontakt</h2>
        <p>E-Mail: <a href={`mailto:${OPERATOR.email}`} className="text-primary-700 underline">{OPERATOR.email}</a></p>

        {OPERATOR.uid && (
          <>
            <h2>Unternehmens-Identifikationsnummer</h2>
            <p>{OPERATOR.uid}</p>
          </>
        )}

        <h2>Hinweis zur Plattform</h2>
        <p>
          skillXchange ist eine nicht gewinnorientierte Vermittlungsplattform. Verträge über Dienstleistungen
          und Vermietungen kommen ausschliesslich zwischen den Nutzerinnen und Nutzern zustande. Für Inhalte
          der Inserate sind die jeweiligen Anbieter verantwortlich.
        </p>

        <h2>Haftung für Links</h2>
        <p>
          Für Inhalte externer Websites, auf die verlinkt wird, sind ausschliesslich deren Betreiber verantwortlich.
        </p>
      </div>
    </div>
  )
}
