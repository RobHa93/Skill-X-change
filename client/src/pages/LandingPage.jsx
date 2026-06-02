import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import {
  Zap, Wrench, PartyPopper, Search, ArrowRight,
  CheckCircle, Users, Shield, Star, ChevronRight,
  Hammer, Leaf, Truck, Sparkles, BriefcaseBusiness, MapPin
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
      <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/5 rounded-full" />
        <div className="absolute -bottom-16 -left-16 w-72 h-72 bg-white/5 rounded-full" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
              <MapPin className="h-4 w-4" />
              Die Tauschplattform für deine Region
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
              skillXchange
            </h1>
            <p className="text-xl lg:text-2xl text-primary-100 mb-4 font-light">
              Finde Dienstleistungen, vermiete Werkzeug und tausche Fähigkeiten in deiner Region.
            </p>
            <p className="text-primary-200 mb-8 text-base lg:text-lg">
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
                  className="w-full pl-11 pr-4 py-3 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white/50 text-base"
                />
              </div>
              <button
                type="submit"
                className="bg-white text-primary-700 font-semibold px-5 py-3 rounded-xl hover:bg-primary-50 transition-colors flex items-center gap-2 whitespace-nowrap"
              >
                Suchen <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-3 mt-6">
              <Link
                to="/register"
                className="btn-primary bg-white text-primary-700 hover:bg-primary-50 px-6 py-3 text-sm font-semibold rounded-xl focus:ring-white"
              >
                Jetzt registrieren
              </Link>
              <Link
                to="/listings"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-xl border border-white/30 text-white hover:bg-white/10 transition-colors"
              >
                Inserate durchsuchen <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Category Quick Links ──────────────────────────────────────── */}
      <section className="bg-white border-b border-gray-100 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map(({ icon: Icon, label, href }) => (
              <Link
                key={label}
                to={href}
                className="flex items-center gap-2 flex-shrink-0 px-4 py-2 rounded-full border border-gray-200 text-sm font-medium text-gray-600 hover:border-primary-300 hover:text-primary-600 hover:bg-primary-50 transition-all"
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Features ─────────────────────────────────────────────────── */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">Was du auf skillXchange findest</h2>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto">
              Alles an einem Ort – Dienstleistungen und Mietangebote von Privatpersonen und Gewerbe.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, description, color, href }) => (
              <Link
                key={title}
                to={href}
                className="card p-8 hover:shadow-md transition-shadow group"
              >
                <div className={`inline-flex p-3 rounded-xl ${color} mb-5`}>
                  <Icon className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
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
          <div className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">So funktioniert es</h2>
            <p className="text-lg text-gray-500">In drei Schritten zum richtigen Angebot.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connector line (desktop) */}
            <div className="hidden md:block absolute top-8 left-1/3 right-1/3 h-0.5 bg-primary-100" />

            {steps.map(({ step, title, desc }) => (
              <div key={step} className="flex flex-col items-center text-center relative">
                <div className="h-16 w-16 rounded-full bg-primary-600 text-white font-extrabold text-xl flex items-center justify-center mb-5 z-10">
                  {step}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link to="/listings" className="btn-primary px-8 py-3 text-base rounded-xl">
              Inserate durchsuchen <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Benefits ─────────────────────────────────────────────────── */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">Vorteile für alle</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Provider Benefits */}
            <div className="card p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 bg-primary-100 rounded-xl">
                  <BriefcaseBusiness className="h-6 w-6 text-primary-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Vorteile für Anbieter</h3>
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
            <div className="card p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 bg-green-100 rounded-xl">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Vorteile für Suchende</h3>
              </div>
              <ul className="space-y-3">
                {seekerBenefits.map(b => (
                  <li key={b} className="flex items-center gap-3 text-gray-600">
                    <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                    {b}
                  </li>
                ))}
              </ul>
              <Link to="/listings" className="btn-secondary mt-8 w-full justify-center py-3 border-gray-300">
                Angebote entdecken
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Trust / Disclaimer ───────────────────────────────────────── */}
      <section className="py-14 bg-amber-50 border-y border-amber-100">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <Shield className="h-10 w-10 text-amber-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-3">Transparente Plattform</h3>
          <p className="text-gray-600 leading-relaxed">
            skillXchange vermittelt nur den Kontakt zwischen Anbieter und Interessent.
            Zahlung und Abwicklung erfolgen direkt zwischen den Nutzern.
            Die Plattform übernimmt keine Garantie für Leistungen oder Vereinbarungen.
          </p>
        </div>
      </section>

      {/* ─── CTA Banner ───────────────────────────────────────────────── */}
      <section className="py-20 bg-primary-600 text-white text-center">
        <div className="max-w-3xl mx-auto px-4">
          <Star className="h-12 w-12 mx-auto mb-5 text-primary-200" />
          <h2 className="text-3xl lg:text-4xl font-extrabold mb-4">Jetzt mitmachen</h2>
          <p className="text-primary-200 text-lg mb-8">
            Erstelle kostenlos dein Profil und schalte dein erstes Inserat.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/register"
              className="btn-primary bg-white text-primary-700 hover:bg-primary-50 px-8 py-3 text-base rounded-xl font-semibold focus:ring-white"
            >
              Kostenlos registrieren
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center px-8 py-3 text-base font-semibold rounded-xl border border-white/30 text-white hover:bg-white/10 transition-colors"
            >
              Bereits registriert? Einloggen
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
