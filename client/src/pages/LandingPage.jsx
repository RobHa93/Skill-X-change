import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import {
  Wrench, PartyPopper, Search, ArrowRight, ArrowUpRight,
  Check, Handshake, ChevronRight,
  Hammer, Leaf, Truck, Sparkles, BriefcaseBusiness, MapPin, Zap, LayoutGrid
} from 'lucide-react'
import Reveal from '../components/shared/Reveal'
import ListingCard, { ListingCardSkeleton } from '../components/listings/ListingCard'
import { listingService } from '../services/listing.service'
import { LISTING_CATEGORIES } from '../utils/helpers'
import { ACTIVE_CANTONS } from '../utils/cantons'
import HeroPerson from '../assets/img/hero-person.png'

const LATEST_COUNT = 4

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

// Neueste öffentliche Inserate für die Startseite. Fehler blenden den Abschnitt nur aus –
// die Startseite soll ohne Backend nicht mit einer Fehlermeldung beginnen.
function useLatestListings(count) {
  const [state, setState] = useState({ listings: [], loading: true })

  useEffect(() => {
    let cancelled = false
    listingService.getListings({ limit: count })
      .then(({ listings }) => { if (!cancelled) setState({ listings, loading: false }) })
      .catch(() => { if (!cancelled) setState({ listings: [], loading: false }) })
    return () => { cancelled = true }
  }, [count])

  return state
}

export default function LandingPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()
  const latest = useLatestListings(LATEST_COUNT)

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
                    <dd className="text-sm text-gray-600 mt-1.5">{label}</dd>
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
                      <span className="block text-xs text-gray-600">Ohne Zwischenhändler</span>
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
                      <span className="block text-xs text-gray-600">Von Garten bis IT-Hilfe</span>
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

      {/* ─── Neueste Inserate ─────────────────────────────────────────── */}
      {(latest.loading || latest.listings.length > 0) && (
        <section aria-labelledby="neu-heading" className="py-16 lg:py-20 bg-cream border-y border-primary-100/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-6 mb-8">
              <div>
                <h2 id="neu-heading" className="text-3xl lg:text-4xl text-ink">Neu auf skillXchange</h2>
                <p className="mt-2 text-gray-600 max-w-xl text-pretty">
                  Frisch inseriert – Dienstleistungen und Mietangebote aus deiner Region.
                </p>
              </div>
              <Link to="/listings" className="hidden sm:inline-flex items-center gap-1.5 shrink-0 py-2 font-semibold text-primary-700 hover:text-primary-800 group/all">
                Alle Inserate
                <ArrowRight className="h-4 w-4 transition-transform duration-300 ease-out-expo group-hover/all:translate-x-0.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5" aria-busy={latest.loading}>
              {latest.loading
                ? Array.from({ length: LATEST_COUNT }, (_, i) => <ListingCardSkeleton key={i} />)
                : latest.listings.map(listing => <ListingCard key={listing.id} listing={listing} />)}
            </div>

            <Link to="/listings" className="sm:hidden btn-secondary w-full mt-6">
              Alle Inserate <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      {/* ─── Bereiche mit Kategorien ──────────────────────────────────── */}
      <section aria-labelledby="bereiche-heading" className="py-20 lg:py-28 bg-paper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <Reveal className="lg:col-span-4 lg:sticky lg:top-32 self-start">
            <h2 id="bereiche-heading" className="text-4xl lg:text-5xl text-ink mb-5 leading-[1.05]">
              Was du auf skillXchange <span className="italic font-medium text-primary-600">findest</span>
            </h2>
            <p className="text-lg text-gray-600 leading-relaxed text-pretty">
              Dienstleistungen und Mietangebote von Privatpersonen und Gewerbe – sortiert nach Kategorie, gefiltert nach Kanton.
            </p>
          </Reveal>

          <ul className="lg:col-span-8 border-t border-primary-200/80">
            {offerings.map(({ icon: Icon, title, description, href, tone, categories }, i) => (
              <Reveal as="li" key={title} delay={i * 120} className="border-b border-primary-200/80 py-8 sm:py-10">
                <div className="flex flex-col sm:flex-row gap-5 sm:gap-8">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tone}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-2xl sm:text-3xl text-ink leading-tight">
                      <Link to={href} className="group/title hover:text-primary-700 transition-colors focus:outline-none focus-visible:underline decoration-2 underline-offset-4">
                        <TitleWithArrow title={title} />
                      </Link>
                    </h3>
                    <p className="text-gray-600 leading-relaxed mt-2 mb-5 max-w-xl text-pretty">{description}</p>
                    <div className="flex flex-wrap gap-x-2 gap-y-3">
                      {categories.map(c => (
                        <Link
                          key={c.href}
                          to={c.href}
                          className="relative rounded-full bg-white px-3 py-1 text-sm text-gray-700 ring-1 ring-primary-100 hover:bg-primary-700 hover:text-white hover:ring-primary-700 transition-colors duration-200 after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-[''] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                        >
                          {c.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ─── Ablauf ───────────────────────────────────────────────────── */}
      <section aria-labelledby="ablauf-heading" className="py-20 lg:py-28 bg-cream border-y border-primary-100/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-xl mb-12 lg:mb-14">
            <h2 id="ablauf-heading" className="text-4xl lg:text-5xl text-ink mb-4">So funktioniert es</h2>
            <p className="text-lg text-gray-600">In drei Schritten zum richtigen Angebot.</p>
          </Reveal>

          <ol className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
            {steps.map(({ step, title, desc }, i) => (
              <Reveal as="li" key={step} delay={i * 150} className="relative pt-6 border-t border-primary-200">
                <span aria-hidden="true" className="absolute -top-px left-0 h-0.5 w-16 bg-accent-400" />
                <span aria-hidden="true" className="font-display italic text-5xl text-primary-300 leading-none">{step}</span>
                <h3 className="text-xl text-ink mt-4 mb-2">{title}</h3>
                <p className="text-gray-600 leading-relaxed text-pretty">{desc}</p>
              </Reveal>
            ))}
          </ol>

          <Reveal className="mt-12 lg:mt-14 flex gap-4 rounded-2xl bg-white/70 ring-1 ring-primary-100 p-5 sm:p-6 max-w-3xl">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-100 text-accent-700">
              <Handshake className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="text-sm sm:text-base text-gray-700 leading-relaxed text-pretty">
              <span className="font-semibold text-ink">Transparente Plattform: </span>
              skillXchange vermittelt nur den Kontakt zwischen Anbieter und Interessent.
              Zahlung und Abwicklung erfolgen direkt zwischen den Nutzern.
              Die Plattform übernimmt keine Garantie für Leistungen oder Vereinbarungen.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ─── Mitmachen: Vorteile und Registrierung ────────────────────── */}
      <section aria-labelledby="mitmachen-heading" className="py-20 lg:py-24 bg-paper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="relative isolate overflow-hidden rounded-[2rem] bg-primary-800 text-white px-6 py-12 sm:px-10 sm:py-14 lg:px-14 lg:py-16">
            <div aria-hidden="true" className="absolute -top-40 -right-24 -z-10 h-[28rem] w-[28rem] rounded-full bg-primary-500/35 blur-3xl" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10">
              <div className="lg:col-span-5 flex flex-col">
                <h2 id="mitmachen-heading" className="text-4xl lg:text-5xl leading-[1.05] mb-4">
                  Jetzt <span className="italic font-medium text-accent-200">mitmachen</span>
                </h2>
                <p className="text-primary-100 text-lg mb-9 max-w-md text-pretty">
                  Erstelle kostenlos dein Profil und schalte dein erstes Inserat.
                </p>
                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 lg:mt-auto">
                  <Link
                    to="/register"
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-accent-300 text-ink font-semibold px-7 py-3.5 hover:bg-accent-200 hover:-translate-y-0.5 active:scale-[0.98] transition duration-300 ease-out-expo focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-200 focus-visible:ring-offset-2 focus-visible:ring-offset-primary-800"
                  >
                    Kostenlos registrieren <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center justify-center whitespace-nowrap px-7 py-3.5 font-semibold rounded-full ring-1 ring-white/30 text-white hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    Bereits registriert? Einloggen
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-10 sm:gap-8 lg:pl-10 lg:border-l lg:border-white/15">
                <BenefitList icon={BriefcaseBusiness} title="Für Anbieter" items={providerBenefits} />
                <BenefitList icon={Search} title="Für Suchende" items={seekerBenefits} />
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  )
}

// Titel mit Pfeil; der Pfeil bleibt beim Umbruch am letzten Wort
function TitleWithArrow({ title }) {
  const lastSpace = title.lastIndexOf(' ')
  const head = title.slice(0, lastSpace + 1)
  const lastWord = title.slice(lastSpace + 1)
  return (
    <>
      {head}
      <span className="whitespace-nowrap">
        {lastWord}
        <ArrowUpRight
          className="ml-1.5 inline-block h-5 w-5 align-[-0.05em] text-primary-400 transition-transform duration-300 ease-out-expo group-hover/title:translate-x-0.5 group-hover/title:-translate-y-0.5"
          aria-hidden="true"
        />
      </span>
    </>
  )
}

function BenefitList({ icon: Icon, title, items }) {
  return (
    <div>
      <h3 className="flex items-center gap-2.5 text-xl mb-5">
        <Icon className="h-5 w-5 text-accent-200" aria-hidden="true" />
        {title}
      </h3>
      <ul className="space-y-3">
        {items.map(item => (
          <li key={item} className="flex gap-3 text-primary-50 leading-snug">
            <Check className="h-5 w-5 shrink-0 text-accent-300" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
