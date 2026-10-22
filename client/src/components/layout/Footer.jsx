import { Link } from 'react-router-dom'
import BrandIcon from '../shared/BrandIcon'

export default function Footer() {
  return (
    <footer className="bg-ink text-primary-100/75 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2.5 text-white font-display font-bold text-xl mb-3">
              <BrandIcon className="h-9 w-9" />
              skillXchange
            </div>
            <p className="text-sm leading-relaxed max-w-sm">
              Die Plattform für Dienstleistungen, Werkzeugvermietung und Event-Equipment in deiner Region. Verbindet Menschen – Abwicklung direkt zwischen Anbieter und Interessent.
            </p>
            <p className="mt-4 text-xs text-primary-100/60">
              skillXchange vermittelt nur. Keine Zahlungsabwicklung über die Plattform.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-3">Plattform</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/listings" className="hover:text-accent-300 transition-colors">Inserate durchsuchen</Link></li>
              <li><Link to="/register" className="hover:text-accent-300 transition-colors">Registrieren</Link></li>
              <li><Link to="/login" className="hover:text-accent-300 transition-colors">Einloggen</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm mb-3">Rechtliches</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/terms" className="hover:text-accent-300 transition-colors">AGB</Link></li>
              <li><Link to="/privacy" className="hover:text-accent-300 transition-colors">Datenschutz</Link></li>
              <li><Link to="/impressum" className="hover:text-accent-300 transition-colors">Impressum</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-10 pt-6 text-sm text-center text-primary-100/60">
          © {new Date().getFullYear()} skillXchange. Alle Rechte vorbehalten.
        </div>
      </div>
    </footer>
  )
}
