import { useEffect, useState, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, X, Search } from 'lucide-react'
import { listingService } from '../services/listing.service'
import { LISTING_CATEGORIES, FULFILLMENT_TYPES, getCategoryLabel, getFulfillmentLabel, getErrorMessage } from '../utils/helpers'
import { LISTING_CANTONS, getCantonName } from '../utils/cantons'
import ListingCard, { ListingCardSkeleton } from '../components/listings/ListingCard'
import Alert from '../components/shared/Alert'
import Select from '../components/ui/Select'
import Input from '../components/ui/Input'
import Pagination from '../components/ui/Pagination'

const PAGE_SIZE = 20
const PRICE_PATTERN = /^\d+(\.\d{1,2})?$/

const TYPE_OPTIONS = [
  { value: '', label: 'Alle' },
  { value: 'service', label: 'Dienstleistungen' },
  { value: 'rental', label: 'Vermietungen' },
]

const SORT_OPTIONS = [
  { value: '', label: 'Neueste zuerst' },
  { value: 'priceAsc', label: 'Preis aufsteigend' },
  { value: 'priceDesc', label: 'Preis absteigend' },
]

const CANTON_OPTIONS = [
  { value: '', label: 'Alle Kantone' },
  ...LISTING_CANTONS.map(c => ({ value: c.code, label: `${c.code} – ${c.name}` })),
]

// Fulfillment-Optionen für alle Typen kombiniert (mit Typ-Label)
const FULFILLMENT_ALL_OPTIONS = [
  { value: '', label: 'Alle Abwicklungen' },
  { value: 'pickup', label: 'Nur Abholung' },
  { value: 'delivery', label: 'Nur Zustellung' },
  { value: 'onsite', label: 'Vor Ort' },
  { value: 'remote', label: 'Remote / Online' },
  { value: 'by_agreement', label: 'Nach Absprache' },
]

const FULFILLMENT_BY_TYPE = {
  rental: [
    { value: '', label: 'Alle Abwicklungen' },
    ...FULFILLMENT_TYPES.rental,
  ],
  service: [
    { value: '', label: 'Alle Durchführungen' },
    ...FULFILLMENT_TYPES.service,
  ],
}

export default function ListingsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [listings, setListings] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  // Weitere Filter offen anzeigen, wenn beim Laden schon welche aktiv sind
  const [showFilters, setShowFilters] = useState(() =>
    ['category', 'fulfillmentType', 'minPrice', 'maxPrice'].some(k => searchParams.get(k)))

  const search = searchParams.get('search') || ''
  const type = searchParams.get('type') || ''
  const category = searchParams.get('category') || ''
  const canton = searchParams.get('canton') || ''
  const fulfillmentType = searchParams.get('fulfillmentType') || ''
  const sort = searchParams.get('sort') || ''
  const minPrice = searchParams.get('minPrice') || ''
  const maxPrice = searchParams.get('maxPrice') || ''
  const page = Math.max(1, parseInt(searchParams.get('page'), 10) || 1)

  const [localSearch, setLocalSearch] = useState(search)
  // Suchfeld folgt der URL (z. B. Zurück-Navigation oder Suche aus dem Hero)
  useEffect(() => { setLocalSearch(search) }, [search])
  // Preisfelder lokal halten und erst nach kurzer Tipp-Pause übernehmen (nicht ein Request pro Tastendruck)
  const [priceInput, setPriceInput] = useState({ minPrice, maxPrice })

  const fetchListings = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (search) params.search = search
      if (type) params.type = type
      if (category) params.category = category
      if (canton) params.canton = canton
      if (fulfillmentType) params.fulfillmentType = fulfillmentType
      if (sort) params.sort = sort
      if (minPrice) params.minPrice = minPrice
      if (maxPrice) params.maxPrice = maxPrice
      params.page = page
      params.limit = PAGE_SIZE

      const data = await listingService.getListings(params)
      setListings(data.listings)
      setTotal(data.total)
    } catch (err) {
      setListings([])
      setTotal(0)
      setError(err.response?.status === 422
        ? `Ungültiger Filter: ${getErrorMessage(err)}`
        : 'Inserate konnten nicht geladen werden.')
    } finally {
      setLoading(false)
    }
  }, [search, type, category, canton, fulfillmentType, sort, minPrice, maxPrice, page])

  useEffect(() => { fetchListings() }, [fetchListings])

  // URL → Eingabefelder (z. B. bei "Filter zurücksetzen" oder Zurück-Navigation)
  useEffect(() => { setPriceInput({ minPrice, maxPrice }) }, [minPrice, maxPrice])

  // Eingabefelder → URL, verzögert und nur gültige Werte
  useEffect(() => {
    const timer = setTimeout(() => {
      for (const key of ['minPrice', 'maxPrice']) {
        const value = priceInput[key].trim()
        const current = key === 'minPrice' ? minPrice : maxPrice
        if (value === current) continue
        if (value === '' || PRICE_PATTERN.test(value)) updateParam(key, value)
      }
    }, 500)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [priceInput])

  function changePage(nextPage) {
    updateParam('page', nextPage > 1 ? String(nextPage) : '')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function updateParam(key, value) {
    const params = Object.fromEntries(searchParams.entries())
    if (value) params[key] = value
    else delete params[key]
    // Jede Filteränderung beginnt wieder auf Seite 1
    if (key !== 'page') delete params.page
    // Kategorie zurücksetzen wenn Typ geändert wird
    if (key === 'type') delete params.category
    // fulfillmentType zurücksetzen wenn Typ geändert wird (ggf. unpassende Option)
    if (key === 'type') delete params.fulfillmentType
    setSearchParams(params)
  }

  function handleSearch(e) {
    e.preventDefault()
    updateParam('search', localSearch)
  }

  function clearFilters() {
    setLocalSearch('')
    setPriceInput({ minPrice: '', maxPrice: '' })
    setSearchParams({})
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const hasFilters = search || type || category || canton || fulfillmentType || sort || minPrice || maxPrice
  const advancedCount = [category, fulfillmentType, minPrice, maxPrice].filter(Boolean).length
  const categoryOptions = type
    ? [{ value: '', label: 'Alle Kategorien' }, ...(LISTING_CATEGORIES[type] || [])]
    : [{ value: '', label: 'Erst Typ wählen' }]

  const fulfillmentOptions = type
    ? FULFILLMENT_BY_TYPE[type] || FULFILLMENT_ALL_OPTIONS
    : FULFILLMENT_ALL_OPTIONS

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
      {/* Kopf */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-6">
        <div>
          <h1 className="text-3xl lg:text-4xl text-ink">Inserate</h1>
          <p className="text-gray-600 mt-1" aria-live="polite">
            {loading ? 'Angebote werden geladen…' : `${total} Angebot${total !== 1 ? 'e' : ''}${canton ? ` in ${getCantonName(canton)}` : ''}`}
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-600">
          <span className="shrink-0">Sortieren</span>
          <select
            value={sort}
            onChange={e => updateParam('sort', e.target.value)}
            className="input py-2 pr-8 text-sm w-auto"
          >
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
      </div>

      {/* Suche und Filter */}
      <div className="rounded-2xl bg-white ring-1 ring-primary-100 p-3 sm:p-4 mb-6 space-y-3">
        <form onSubmit={handleSearch} className="flex gap-2" role="search">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-600" aria-hidden="true" />
            <input
              type="search"
              value={localSearch}
              onChange={e => setLocalSearch(e.target.value)}
              placeholder="Bohrmaschine, Nachhilfe, Partyzelt…"
              aria-label="Inserate durchsuchen"
              className="input pl-10 rounded-full"
            />
          </div>
          <button type="submit" className="btn-primary px-5">
            <Search className="h-4 w-4 sm:hidden" aria-hidden="true" />
            <span className="hidden sm:inline">Suchen</span>
            <span className="sr-only sm:hidden">Suchen</span>
          </button>
        </form>

        <div className="flex flex-col md:flex-row md:items-center gap-3">
          {/* Typ-Umschalter */}
          <div className="inline-flex rounded-full bg-paper p-1 ring-1 ring-primary-100 self-start" role="group" aria-label="Angebotstyp">
            {TYPE_OPTIONS.map(o => (
              <button
                key={o.value}
                type="button"
                onClick={() => updateParam('type', o.value)}
                aria-pressed={type === o.value}
                className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${type === o.value ? 'bg-primary-700 text-white shadow-sm' : 'text-gray-700 hover:text-ink'}`}
              >
                {o.label}
              </button>
            ))}
          </div>

          <div className="flex gap-2 md:ml-auto">
            <select
              value={canton}
              onChange={e => updateParam('canton', e.target.value)}
              aria-label="Kanton"
              className="input py-2 text-sm flex-1 md:w-56"
            >
              {CANTON_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <button
              type="button"
              onClick={() => setShowFilters(f => !f)}
              aria-expanded={showFilters}
              aria-controls="weitere-filter"
              className={`btn-secondary py-2 text-sm shrink-0 ${showFilters ? 'border-primary-400 bg-primary-50' : ''}`}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Weitere Filter
              {advancedCount > 0 && (
                <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary-700 px-1.5 text-[11px] text-white">
                  {advancedCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {showFilters && (
          <div id="weitere-filter" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-primary-100">
            <Select
              label="Kategorie"
              value={category}
              onChange={e => updateParam('category', e.target.value)}
              options={categoryOptions}
              disabled={!type}
            />
            <Select
              label={type === 'service' ? 'Durchführung' : 'Abwicklung'}
              value={fulfillmentType}
              onChange={e => updateParam('fulfillmentType', e.target.value)}
              options={fulfillmentOptions}
            />
            <Input
              label="Preis ab (CHF)"
              type="number"
              inputMode="decimal"
              min="0"
              value={priceInput.minPrice}
              onChange={e => setPriceInput(p => ({ ...p, minPrice: e.target.value }))}
              placeholder="0"
            />
            <Input
              label="Preis bis (CHF)"
              type="number"
              inputMode="decimal"
              min="0"
              value={priceInput.maxPrice}
              onChange={e => setPriceInput(p => ({ ...p, maxPrice: e.target.value }))}
              placeholder="beliebig"
            />
          </div>
        )}

        {hasFilters && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {search && <FilterChip label={`«${search}»`} onRemove={() => { setLocalSearch(''); updateParam('search', '') }} />}
            {category && <FilterChip label={getCategoryLabel(category, type)} onRemove={() => updateParam('category', '')} />}
            {canton && <FilterChip label={getCantonName(canton)} onRemove={() => updateParam('canton', '')} />}
            {fulfillmentType && <FilterChip label={getFulfillmentLabel(fulfillmentType)} onRemove={() => updateParam('fulfillmentType', '')} />}
            {minPrice && <FilterChip label={`ab CHF ${minPrice}`} onRemove={() => updateParam('minPrice', '')} />}
            {maxPrice && <FilterChip label={`bis CHF ${maxPrice}`} onRemove={() => updateParam('maxPrice', '')} />}
            <button onClick={clearFilters} className="ml-auto text-sm text-gray-600 underline underline-offset-2 hover:text-ink">
              Alle zurücksetzen
            </button>
          </div>
        )}
      </div>

      {/* Ergebnisse */}
      {error && <div className="mb-6"><Alert type="error" message={error} /></div>}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
          {Array.from({ length: 8 }, (_, i) => <ListingCardSkeleton key={i} />)}
        </div>
      ) : listings.length === 0 && !error ? (
        <div className="rounded-2xl bg-cream ring-1 ring-primary-100 px-6 py-16 text-center">
          <Search className="h-10 w-10 text-primary-300 mx-auto mb-4" aria-hidden="true" />
          <h2 className="text-xl text-ink mb-2">Keine passenden Angebote</h2>
          <p className="text-gray-600 max-w-md mx-auto">
            {hasFilters
              ? 'Versuche einen anderen Suchbegriff, einen Nachbarkanton oder entferne einzelne Filter.'
              : 'Hier ist es noch ruhig. Sei die erste Person, die etwas anbietet.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
            {hasFilters && <button onClick={clearFilters} className="btn-secondary">Filter zurücksetzen</button>}
            <Link to="/dashboard/listings/new" className="btn-primary">Selbst etwas anbieten</Link>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
            {listings.map(listing => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onChange={changePage} className="mt-10" />
          {totalPages > 1 && (
            <p className="text-center text-sm text-gray-600 mt-3">
              Seite {page} von {totalPages}
            </p>
          )}
        </>
      )}
    </div>
  )
}

function FilterChip({ label, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1 pl-3 pr-1 py-1 rounded-full bg-primary-50 text-primary-800 ring-1 ring-primary-200 text-sm">
      {label}
      <button
        onClick={onRemove}
        className="relative rounded-full p-0.5 hover:bg-primary-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 after:absolute after:-inset-2.5 after:content-['']"
        aria-label={`Filter «${label}» entfernen`}
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </span>
  )
}
