import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import {
  Wrench, PartyPopper, Search, ArrowRight,
  CheckCircle, Users, Shield, ChevronRight,
  Hammer, Leaf, Truck, Sparkles, BriefcaseBusiness, MapPin, Zap
} from 'lucide-react'

const features = [
  {
    icon: BriefcaseBusiness,
    title: 'Dienstleistungen finden',
    description: 'Elektriker, Gärtner, Schreiner, Nachhilfe und vieles mehr – direkt in deiner Region.',
    color: 'bg-blue-50 text-blue-600',
    href: '/listings?type=service',
  },
  {
    icon: Wrench,
    title: 'Werkzeug & Material mieten',
    description: 'Bohrmaschine, Rasenmäher, Hochdruckreiniger – günstig mieten statt kaufen.',
    color: 'bg-green-50 text-green-600',
    href: '/listings?type=rental&category=werkzeug',
  },
  {
    icon: PartyPopper,
    title: 'Event-Equipment mieten',
    description: 'Zapfanlage, Partyzelt, Fotobox, Lautsprecher – alles für dein nächstes Fest.',
    color: 'bg-purple-50 text-purple-600',
    href: '/listings?type=rental&category=fest',
  },
]

const steps = [
  { step: '1', title: 'Inserat entdecken', desc: 'Durchsuche hunderte Angebote mit Filter nach Region, Kategorie und Preis.' },
  { step: '2', title: 'Kontakt aufnehmen', desc: 'Sende dem Anbieter direkt eine Nachricht über das Kontaktformular.' },
  { step: '3', title: 'Direkt abwickeln', desc: 'Zahlung und Abwicklung erfolgen direkt zwischen euch – ohne Zwischenstelle.' },
]

const providerBenefits = [
  'Kostenlos Inserate erstellen',
  'Tausende potenzielle Kunden erreichen',
  'Profil als Privat- oder Gewerbeanbieter',
  'Einfache Inseratsverwaltung im Dashboard',
  'Optional: Inserat boosten für mehr Sichtbarkeit',
]

const seekerBenefits = [
  'Lokale Angebote auf einen Blick',
  'Filtere nach Typ, Kategorie & Preis',
  'Direkte Kontaktaufnahme mit Anbieter',
  'Kein Konto erforderlich zum Stöbern',
  'Gewerbe-Anbieter klar erkennbar',
]

const categories = [
  { icon: Hammer, label: 'Werkzeug', href: '/listings?type=rental&category=werkzeug' },
  { icon: Leaf, label: 'Garten', href: '/listings?type=rental&category=garten' },
  { icon: Truck, label: 'Fahrzeuge', href: '/listings?type=rental&category=fahrzeuge' },
  { icon: PartyPopper, label: 'Fest & Party', href: '/listings?type=rental&category=fest' },
  { icon: Sparkles, label: 'Reinigung', href: '/listings?type=service&category=reinigung' },
  { icon: Zap, label: 'Elektrik', href: '/listings?type=service&category=elektrik' },
]

export default function LandingPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()

  function handleSearch(e) {
    e.preventDefault()
    navigate(`/listings?search=${encodeURIComponent(searchQuery)}`)
  }

  return (
    <div className="overflow-x-hidden">
      {/* ─── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-8 items-center">
            {/* Copy + search */}
            <div className="lg:col-span-3">
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded px-3 py-1.5 text-sm font-medium mb-6">
                <MapPin className="h-4 w-4" />
                Die Tauschplattform für deine Region
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-extrabold leading-[1.05] mb-6">
                skillXchange
              </h1>
              <p className="text-xl lg:text-2xl text-primary-100 mb-4">
                Finde Dienstleistungen, vermiete Werkzeug und tausche Fähigkeiten in deiner Region.
              </p>
              <p className="text-primary-200 mb-8 text-base lg:text-lg max-w-xl">
                Verbinde dich mit lokalen Anbietern — günstig, direkt und unkompliziert.
              </p>

              {/* Search */}
              <form onSubmit={handleSearch} className="flex gap-2 max-w-lg">
                <div className="flex-1 relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Elektrik, Bohrmaschine, Partyzelt…"
                    className="w-full pl-11 pr-4 py-3 rounded-md text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white/50 text-base"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-white text-primary-700 font-semibold px-5 py-3 rounded-md hover:bg-primary-50 transition-colors flex items-center gap-2 whitespace-nowrap"
                >
                  Suchen <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              {/* CTA Buttons */}
              <div className="flex flex-wrap gap-3 mt-6">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 bg-accent-400 text-ink font-semibold px-6 py-3 text-sm rounded-md hover:bg-accent-300 transition-colors"
                >
                  Jetzt registrieren
                </Link>
                <Link
                  to="/listings"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-md border border-white/30 text-white hover:bg-white/10 transition-colors"
                >
                  Inserate durchsuchen <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Category pegboard */}
            <div className="lg:col-span-2">
              <div className="border border-white/15 rounded-md bg-white/5 p-4">
                <p className="text-xs font-medium text-primary-200 uppercase tracking-wide mb-3">
                  Beliebte Kategorien
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {categories.map(({ icon: Icon, label, href }) => (
                    <Link
                      key={label}
                      to={href}
                      className="flex flex-col items-center justify-center gap-2 aspect-square rounded-md border border-white/15 hover:bg-white/10 hover:border-white/30 transition-colors text-center px-1.5"
                    >
                      <Icon className="h-5 w-5" />
                      <span className="text-xs font-medium leading-tight">{label}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Features ─────────────────────────────────────────────────── */}
      <section className="py-20 bg-paper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-ink mb-4">Was du auf skillXchange findest</h2>
            <p className="text-lg text-gray-500">
              Alles an einem Ort – Dienstleistungen und Mietangebote von Privatpersonen und Gewerbe.
            </p>
          </div>

          <div className="border border-gray-200 rounded-md bg-white grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-200">
            {features.map(({ icon: Icon, title, description, color, href }) => (
              <Link
                key={title}
                to={href}
                className="p-8 hover:bg-primary-50/40 transition-colors group"
              >
                <div className={`inline-flex p-3 rounded-md ${color} mb-5`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold text-ink mb-2 group-hover:text-primary-600 transition-colors">
                  {title}
                </h3>
                <p className="text-gray-500 leading-relaxed">{description}</p>
                <div className="flex items-center gap-1 mt-4 text-primary-600 font-medium text-sm">
                  Jetzt entdecken <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── How it works ─────────────────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mb-14">
            <h2 className="text-3xl lg:text-4xl font-bold text-ink mb-4">So funktioniert es</h2>
            <p className="text-lg text-gray-500">In drei Schritten zum richtigen Angebot.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map(({ step, title, desc }) => (
              <div key={step} className="border-t-2 border-primary-600 pt-5">
                <span className="font-display text-4xl font-extrabold text-primary-200 leading-none">{step}</span>
                <h3 className="text-lg font-semibold text-ink mt-3 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link to="/listings" className="btn-primary px-8 py-3 text-base">
              Inserate durchsuchen <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Benefits ─────────────────────────────────────────────────── */}
      <section className="py-20 bg-paper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mb-14">
            <h2 className="text-3xl lg:text-4xl font-bold text-ink mb-4">Vorteile für alle</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Provider Benefits */}
            <div className="border border-gray-200 rounded-md bg-white p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 bg-primary-50 rounded-md border border-primary-100">
                  <BriefcaseBusiness className="h-5 w-5 text-primary-600" />
                </div>
                <h3 className="text-xl font-bold text-ink">Vorteile für Anbieter</h3>
              </div>
              <ul className="space-y-3">
                {providerBenefits.map(b => (
                  <li key={b} className="flex items-center gap-3 text-gray-600">
                    <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                    {b}
                  </li>
                ))}
              </ul>
              <Link to="/register" className="btn-primary mt-8 w-full justify-center py-3">
                Kostenlos Inserat erstellen
              </Link>
            </div>

            {/* Seeker Benefits */}
            <div className="border border-gray-200 rounded-md bg-white p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 bg-green-50 rounded-md border border-green-100">
                  <Users className="h-5 w-5 text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-ink">Vorteile für Suchende</h3>
              </div>
              <ul className="space-y-3">
                {seekerBenefits.map(b => (
                  <li key={b} className="flex items-center gap-3 text-gray-600">
                    <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                    {b}
                  </li>
                ))}
              </ul>
              <Link to="/listings" className="btn-secondary mt-8 w-full justify-center py-3">
                Angebote entdecken
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Trust / Disclaimer ───────────────────────────────────────── */}
      <section className="py-14 bg-amber-50 border-y border-amber-100">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <Shield className="h-9 w-9 text-amber-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-ink mb-3">Transparente Plattform</h3>
          <p className="text-gray-600 leading-relaxed">
            skillXchange vermittelt nur den Kontakt zwischen Anbieter und Interessent.
            Zahlung und Abwicklung erfolgen direkt zwischen den Nutzern.
            Die Plattform übernimmt keine Garantie für Leistungen oder Vereinbarungen.
          </p>
        </div>
      </section>

      {/* ─── CTA Banner ───────────────────────────────────────────────── */}
      <section className="py-20 bg-ink text-white text-center">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">Jetzt mitmachen</h2>
          <p className="text-gray-400 text-lg mb-8">
            Erstelle kostenlos dein Profil und schalte dein erstes Inserat.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/register"
              className="btn-primary px-8 py-3 text-base"
            >
              Kostenlos registrieren
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center px-8 py-3 text-base font-semibold rounded-md border border-white/20 text-white hover:bg-white/10 transition-colors"
            >
              Bereits registriert? Einloggen
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
