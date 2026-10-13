import { Link } from 'react-router-dom'
import LogoGross from '../../assets/img/SkillXchange_Logo_gross.png'

// Gemeinsamer Rahmen für Login, Registrierung, Passwort- und E-Mail-Seiten
export default function AuthShell({ title, subtitle, children, footer, wide = false }) {
  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-paper flex flex-col">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-primary-200/50 blur-3xl" />
        <div className="absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-accent-200/40 blur-3xl" />
      </div>

      <header className="px-4 pt-6 sm:pt-10 flex justify-center">
        <Link to="/" className="inline-flex rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500" aria-label="skillXchange – zur Startseite">
          <img src={LogoGross} alt="skillXchange" className="h-10 sm:h-12 w-auto" />
        </Link>
      </header>

      <main className="flex-1 flex items-start sm:items-center justify-center px-4 py-8 sm:py-10">
        <div className={`w-full ${wide ? 'max-w-lg' : 'max-w-md'}`}>
          {(title || subtitle) && (
            <div className="text-center mb-6">
              {title && <h1 className="text-3xl text-ink">{title}</h1>}
              {subtitle && <p className="text-gray-600 mt-2">{subtitle}</p>}
            </div>
          )}
          <div className="rounded-2xl bg-white/95 backdrop-blur ring-1 ring-primary-100 shadow-soft p-6 sm:p-8">
            {children}
          </div>
          {footer && <div className="text-center text-sm text-gray-600 mt-6">{footer}</div>}
        </div>
      </main>

      <footer className="pb-6 text-center text-xs text-gray-600 space-x-4">
        <Link to="/terms" className="hover:text-ink">AGB</Link>
        <Link to="/privacy" className="hover:text-ink">Datenschutz</Link>
        <Link to="/impressum" className="hover:text-ink">Impressum</Link>
      </footer>
    </div>
  )
}
