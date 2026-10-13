import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import {
  Wrench, PartyPopper, Search, ArrowRight, ArrowUpRight,
  CheckCircle, Users, Handshake, ChevronRight,
  Hammer, Leaf, Truck, Sparkles, BriefcaseBusiness, MapPin, Zap, LayoutGrid
} from 'lucide-react'
import Reveal from '../components/shared/Reveal'
import { LISTING_CATEGORIES } from '../utils/helpers'
import { ACTIVE_CANTONS } from '../utils/cantons'
import HeroPerson from '../assets/img/hero-person.png'

function categoryLinks(type, values) {
  return values.map(value => {
    const { label } = LISTING_CATEGORIES[type].find(c => c.value === value)
    return { label, href: `/listings?type=${type}&category=${value}` }
  })
}

const offerings = [
  {
    icon: BriefcaseBusiness,
    title: 'Dienstleistungen finden',
    description: 'Elektriker, Gärtnerin, Schreiner oder Nachhilfe – Hilfe von Leuten aus deinem Kanton.',
    href: '/listings?type=service',
    tone: 'bg-primary-100 text-primary-700',
    categories: categoryLinks('service', ['elektrik', 'gartenarbeit', 'schreiner', 'umzug', 'nachhilfe', 'it']),
  },
  {
    icon: Wrench,
    title: 'Werkzeug & Material mieten',
    description: 'Bohrmaschine, Rasenmäher, Hochdruckreiniger – günstig mieten statt neu kaufen.',
    href: '/listings?type=rental',
    tone: 'bg-accent-100 text-accent-700',
    categories: categoryLinks('rental', ['werkzeug', 'garten', 'bau', 'reinigung', 'elektronik']),
  },
  {
    icon: PartyPopper,
    title: 'Event & Transport',
    description: 'Zapfanlage, Partyzelt, Fotobox oder Anhänger – alles für dein nächstes Fest oder den Umzug.',
    href: '/listings?type=rental&category=fest',
    tone: 'bg-amber-100 text-amber-800',
    categories: categoryLinks('rental', ['fest', 'fahrzeuge']),
  },
]

const popular = [
  { icon: Hammer, label: 'Werkzeug', href: '/listings?type=rental&category=werkzeug' },
  { icon: Leaf, label: 'Garten', href: '/listings?type=rental&category=garten' },
  { icon: Truck, label: 'Fahrzeuge', href: '/listings?type=rental&category=fahrzeuge' },
  { icon: PartyPopper, label: 'Fest & Party', href: '/listings?type=rental&category=fest' },
  { icon: Sparkles, label: 'Reinigung', href: '/listings?type=service&category=reinigung' },
  { icon: Zap, label: 'Elektrik', href: '/listings?type=service&category=elektrik' },
]

const categoryCount = LISTING_CATEGORIES.service.length + LISTING_CATEGORIES.rental.length

const stats = [
  { value: ACTIVE_CANTONS.length, label: 'Kantone dabei' },
  { value: '0 %', label: 'Provision' },
  { value: 'Gratis', label: 'inserieren' },
]

const steps = [
  { step: '01', title: 'Inserat entdecken', desc: 'Durchsuche Angebote mit Filter nach Kanton, Kategorie und Preis.' },
  { step: '02', title: 'Kontakt aufnehmen', desc: 'Sende dem Anbieter direkt eine Nachricht über das Kontaktformular.' },
  { step: '03', title: 'Direkt abwickeln', desc: 'Zahlung und Abwicklung erfolgen direkt zwischen euch – ohne Zwischenstelle.' },
]

const providerBenefits = [
  'Kostenlos Inserate erstellen',
  'Kundschaft aus deiner Region erreichen',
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
      <section className="relative isolate overflow-hidden bg-paper">
        {/* Weiche Farbflächen */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-40 -left-32 h-[28rem] w-[28rem] rounded-full bg-primary-200/60 blur-3xl animate-drift" />
          <div className="absolute top-1/3 -right-40 h-[32rem] w-[32rem] rounded-full bg-accent-200/50 blur-3xl animate-drift [animation-delay:-6s]" />
          <div className="absolute -bottom-40 left-1/3 h-80 w-80 rounded-full bg-amber-100/70 blur-3xl animate-drift [animation-delay:-12s]" />
          <svg
            className="absolute left-0 -bottom-6 w-[70rem] max-w-none text-primary-300/60 hidden md:block"
            viewBox="0 0 1120 200"
            fill="none"
          >
            <path
              d="M-20 170 C 160 120, 300 190, 460 160 S 700 60, 800 110 S 1000 200, 1140 90"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              pathLength="1"
              strokeDasharray="1"
              className="animate-draw [animation-delay:600ms] [animation-duration:2.4s]"
            />
          </svg>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-6 items-center">
            {/* Copy + search */}
            <div className="lg:col-span-6 xl:col-span-6">
              <div className="animate-fade-up inline-flex items-center gap-2 rounded-full bg-white/70 border border-primary-200 px-3.5 py-1.5 text-sm font-medium text-primary-700 mb-7 backdrop-blur">
                <MapPin className="h-4 w-4" />
                Die Tauschplattform für deine Region
              </div>

              <h1 className="animate-fade-up [animation-delay:100ms] text-[2.75rem] sm:text-6xl xl:text-7xl font-semibold leading-[1.02] tracking-[-0.03em] text-ink mb-6">
                Teile, was du kannst. Finde, was du{' '}
                <span className="relative inline-block italic font-medium text-primary-600">
                  brauchst
                  <svg
                    aria-hidden="true"
                    className="absolute -bottom-2 left-0 w-full text-accent-400"
                    viewBox="0 0 200 14"
                    preserveAspectRatio="none"
                    fill="none"
                  >
                    <path
                      d="M3 10 C 50 3, 120 2, 197 7"
                      stroke="currentColor"
                      strokeWidth="5"
                      strokeLinecap="round"
                      pathLength="1"
                      strokeDasharray="1"
                      className="animate-draw [animation-delay:900ms]"
                    />
                  </svg>
                </span>
                .
              </h1>

              <p className="animate-fade-up [animation-delay:200ms] text-lg lg:text-xl text-gray-600 leading-relaxed max-w-xl mb-9">
                Dienstleistungen finden, Werkzeug mieten, Fähigkeiten tauschen – direkt mit Menschen aus deinem Kanton.
              </p>

              {/* Search */}
              <form
                onSubmit={handleSearch}
                className="animate-fade-up [animation-delay:300ms] flex items-center gap-2 max-w-xl rounded-full bg-white p-1.5 pl-5 shadow-lift ring-1 ring-primary-100 focus-within:ring-2 focus-within:ring-primary-300 transition-shadow"
              >
                <Search className="h-5 w-5 text-primary-500 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Elektrik, Bohrmaschine, Partyzelt…"
                  aria-label="Inserate durchsuchen"
                  className="flex-1 min-w-0 bg-transparent py-2.5 text-base text-ink placeholder-gray-400 focus:outline-none"
                />
                <button type="submit" className="btn-primary py-3 px-6 shrink-0">
                  <span className="hidden sm:inline">Suchen</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              {/* Beliebte Kategorien */}
              <div className="animate-fade-up [animation-delay:400ms] mt-6 flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-ink mr-1">Beliebt:</span>
                {popular.map(({ icon: Icon, label, href }) => (
                  <Link
                    key={label}
                    to={href}
                    className="group inline-flex items-center gap-1.5 rounded-full border border-primary-200 bg-white/60 px-3 py-1.5 text-sm text-primary-800 backdrop-blur hover:bg-primary-700 hover:border-primary-700 hover:text-white hover:-translate-y-0.5 transition-all duration-300 ease-out-expo"
                  >
                    <Icon className="h-3.5 w-3.5 text-primary-500 group-hover:text-white transition-colors" />
                    {label}
                  </Link>
                ))}
              </div>

              {/* Kennzahlen */}
              <dl className="animate-fade-up [animation-delay:500ms] mt-10 flex flex-wrap gap-x-10 gap-y-4">
                {stats.map(({ value, label }) => (
                  <div key={label}>
                    <dt className="sr-only">{label}</dt>
                    <dd className="font-display text-3xl font-semibold text-ink tabular-nums leading-none">{value}</dd>
                    <dd className="text-sm text-gray-500 mt-1.5">{label}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Bild mit schwebenden Karten */}
            <div className="lg:col-span-6 xl:col-span-6 relative">
              <div className="relative mx-auto max-w-[36rem] lg:ml-auto lg:mr-0">
                <img
                  src={HeroPerson}
                  alt="Frau mit Brille arbeitet konzentriert am Laptop"
                  width="695"
                  height="613"
                  className="animate-image-in [animation-delay:200ms] relative w-full h-auto drop-shadow-[0_30px_40px_rgba(52,66,51,0.18)]"
                />

                {/* Karte: direkter Kontakt */}
                <div className="absolute top-[14%] -left-2 sm:-left-10 animate-pop-in [animation-delay:800ms]">
                  <div className="animate-float flex items-center gap-3 rounded-2xl bg-white/90 backdrop-blur px-4 py-3 shadow-lift ring-1 ring-white">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 text-primary-700">
                      <Handshake className="h-5 w-5" />
                    </span>
                    <span className="leading-tight">
                      <span className="block text-sm font-semibold text-ink">Direkter Kontakt</span>
                      <span className="block text-xs text-gray-500">Ohne Zwischenhändler</span>
                    </span>
                  </div>
                </div>

                {/* Karte: Kategorien */}
                <div className="absolute bottom-[14%] right-0 sm:-right-4 animate-pop-in [animation-delay:1050ms]">
                  <div className="animate-float-slow [animation-delay:-3s] flex items-center gap-3 rounded-2xl bg-white/90 backdrop-blur px-4 py-3 shadow-lift ring-1 ring-white">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-100 text-accent-700">
                      <LayoutGrid className="h-5 w-5" />
                    </span>
                    <span className="leading-tight">
                      <span className="block text-sm font-semibold text-ink">{categoryCount} Kategorien</span>
                      <span className="block text-xs text-gray-500">Von Garten bis IT-Hilfe</span>
                    </span>
                  </div>
                </div>

                {/* Deko-Punkte */}
                <span aria-hidden="true" className="absolute bottom-[30%] left-2 sm:-left-4 h-4 w-4 rounded-full bg-primary-500 animate-float-slow" />
                <span aria-hidden="true" className="absolute top-[4%] right-[12%] h-3 w-3 rounded-full bg-accent-400 animate-float [animation-delay:-2s]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Angebot nach Bereich (mit Kategorien) ──────────────────── */}
      <section className="py-20 lg:py-28 bg-cream border-y border-primary-100/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <Reveal className="lg:col-span-4 lg:sticky lg:top-32 self-start">
            <p className="font-display italic text-lg text-accent-600 mb-3">Drei Bereiche, eine Plattform</p>
            <h2 className="text-4xl lg:text-5xl text-ink mb-5 leading-[1.05]">Was du auf skillXchange findest</h2>
            <p className="text-lg text-gray-600 leading-relaxed mb-8">
              Dienstleistungen und Mietangebote von Privatpersonen und Gewerbe – sortiert nach Kategorie, gefiltert nach Kanton.
            </p>
            <Link to="/listings" className="btn-secondary">
              Alle Inserate <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>

          <div className="lg:col-span-8 space-y-4">
            {offerings.map(({ icon: Icon, title, description, href, tone, categories }, i) => (
              <Reveal
                key={title}
                delay={i * 120}
                className="group rounded-2xl bg-white p-6 sm:p-8 ring-1 ring-primary-100 hover:ring-primary-300 hover:shadow-lift transition-all duration-500 ease-out-expo"
              >
                <div className="flex flex-col sm:flex-row gap-5 sm:gap-7">
                  <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${tone} transition-transform duration-500 ease-spring group-hover:-rotate-6 group-hover:scale-110`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link to={href} className="inline-flex items-center gap-2 group/title">
                      <h3 className="text-2xl text-ink group-hover/title:text-primary-600 transition-colors">{title}</h3>
                      <ArrowUpRight className="h-5 w-5 text-primary-400 transition-transform duration-300 ease-out-expo group-hover/title:translate-x-0.5 group-hover/title:-translate-y-0.5" />
                    </Link>
                    <p className="text-gray-600 leading-relaxed mt-2 mb-5 max-w-xl">{description}</p>
                    <div className="flex flex-wrap gap-2">
                      {categories.map(c => (
                        <Link
                          key={c.href}
                          to={c.href}
                          className="rounded-full bg-paper px-3 py-1 text-sm text-gray-700 ring-1 ring-primary-100 hover:bg-primary-700 hover:text-white hover:ring-primary-700 transition-colors duration-200"
                        >
                          {c.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─── How it works ─────────────────────────────────────────────── */}
      <section className="py-20 lg:py-28 bg-paper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-xl mb-14">
            <p className="font-display italic text-lg text-accent-600 mb-3">Einfach erklärt</p>
            <h2 className="text-4xl lg:text-5xl text-ink mb-4">So funktioniert es</h2>
            <p className="text-lg text-gray-600">In drei Schritten zum richtigen Angebot.</p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
            {steps.map(({ step, title, desc }, i) => (
              <Reveal key={step} delay={i * 150} className="relative pt-6 border-t border-primary-200">
                <span className="absolute -top-px left-0 h-0.5 w-16 bg-accent-400" />
                <span className="font-display italic text-5xl text-primary-300 leading-none">{step}</span>
                <h3 className="text-xl text-ink mt-4 mb-2">{title}</h3>
                <p className="text-gray-600 leading-relaxed">{desc}</p>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-14">
            <Link to="/listings" className="btn-primary px-8 py-3.5 text-base">
              Inserate durchsuchen <ArrowRight className="h-5 w-5" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ─── Benefits ─────────────────────────────────────────────────── */}
      <section className="pb-20 lg:pb-28 bg-paper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-xl mb-12">
            <h2 className="text-4xl lg:text-5xl text-ink">Vorteile für alle</h2>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Provider Benefits */}
            <Reveal className="relative overflow-hidden rounded-3xl bg-primary-800 text-white p-8 lg:p-10 flex flex-col">
              <div aria-hidden="true" className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-primary-500/40 blur-3xl" />
              <div className="relative flex items-center gap-3 mb-7">
                <div className="p-2.5 bg-white/10 rounded-xl ring-1 ring-white/15">
                  <BriefcaseBusiness className="h-5 w-5 text-primary-100" />
                </div>
                <h3 className="text-2xl">Für Anbieter</h3>
              </div>
              <ul className="relative space-y-3.5 mb-9">
                {providerBenefits.map(b => (
                  <li key={b} className="flex items-center gap-3 text-primary-50">
                    <CheckCircle className="h-5 w-5 text-accent-300 shrink-0" />
                    {b}
                  </li>
                ))}
              </ul>
              <Link to="/register" className="relative mt-auto inline-flex items-center justify-center gap-2 rounded-full bg-accent-300 text-ink font-semibold py-3 hover:bg-accent-200 hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-300 ease-out-expo">
                Kostenlos Inserat erstellen
              </Link>
            </Reveal>

            {/* Seeker Benefits */}
            <Reveal delay={120} className="rounded-3xl bg-white ring-1 ring-primary-100 p-8 lg:p-10 flex flex-col">
              <div className="flex items-center gap-3 mb-7">
                <div className="p-2.5 bg-accent-50 rounded-xl ring-1 ring-accent-100">
                  <Users className="h-5 w-5 text-accent-600" />
                </div>
                <h3 className="text-2xl text-ink">Für Suchende</h3>
              </div>
              <ul className="space-y-3.5 mb-9">
                {seekerBenefits.map(b => (
                  <li key={b} className="flex items-center gap-3 text-gray-700">
                    <CheckCircle className="h-5 w-5 text-primary-500 shrink-0" />
                    {b}
                  </li>
                ))}
              </ul>
              <Link to="/listings" className="btn-secondary mt-auto w-full py-3">
                Angebote entdecken
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ─── Trust / Disclaimer ───────────────────────────────────────── */}
      <section className="py-14 bg-accent-50 border-y border-accent-100">
        <Reveal className="max-w-3xl mx-auto px-4 text-center">
          <Handshake className="h-9 w-9 text-accent-600 mx-auto mb-4" />
          <h3 className="text-2xl text-ink mb-3">Transparente Plattform</h3>
          <p className="text-gray-700 leading-relaxed">
            skillXchange vermittelt nur den Kontakt zwischen Anbieter und Interessent.
            Zahlung und Abwicklung erfolgen direkt zwischen den Nutzern.
            Die Plattform übernimmt keine Garantie für Leistungen oder Vereinbarungen.
          </p>
        </Reveal>
      </section>

      {/* ─── CTA Banner ───────────────────────────────────────────────── */}
      <section className="py-20 bg-paper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="relative isolate overflow-hidden rounded-[2rem] bg-primary-700 px-6 py-16 sm:px-12 text-center text-white">
            <div aria-hidden="true" className="absolute -top-32 -left-20 -z-10 h-80 w-80 rounded-full bg-primary-400/50 blur-3xl animate-drift" />
            <div aria-hidden="true" className="absolute -bottom-32 -right-10 -z-10 h-80 w-80 rounded-full bg-accent-400/40 blur-3xl animate-drift [animation-delay:-9s]" />
            <h2 className="text-4xl lg:text-5xl mb-4">
              Jetzt <span className="italic font-medium text-accent-200">mitmachen</span>
            </h2>
            <p className="text-primary-100 text-lg mb-9 max-w-xl mx-auto">
              Erstelle kostenlos dein Profil und schalte dein erstes Inserat.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white text-primary-800 font-semibold px-8 py-3.5 hover:bg-accent-100 hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-300 ease-out-expo"
              >
                Kostenlos registrieren <ChevronRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-8 py-3.5 font-semibold rounded-full ring-1 ring-white/30 text-white hover:bg-white/10 transition-colors"
              >
                Bereits registriert? Einloggen
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
