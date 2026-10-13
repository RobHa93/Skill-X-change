import { Link } from 'react-router-dom'
import { ArrowLeft, Search } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <p className="font-display italic text-6xl text-primary-300 mb-4">404</p>
      <h1 className="text-3xl text-ink mb-3">Diese Seite gibt es nicht</h1>
      <p className="text-gray-600 mb-8">
        Der Link ist vielleicht veraltet oder das Inserat wurde entfernt.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link to="/listings" className="btn-primary">
          <Search className="h-4 w-4" />
          Inserate durchsuchen
        </Link>
        <Link to="/" className="btn-secondary">
          <ArrowLeft className="h-4 w-4" />
          Zur Startseite
        </Link>
      </div>
    </div>
  )
}
