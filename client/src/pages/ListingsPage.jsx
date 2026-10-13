import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, X, Search } from 'lucide-react'
import { listingService } from '../services/listing.service'
import { LISTING_CATEGORIES, FULFILLMENT_TYPES, getCategoryLabel, getFulfillmentLabel, getErrorMessage } from '../utils/helpers'
import { ACTIVE_CANTONS } from '../utils/cantons'
import ListingCard from '../components/listings/ListingCard'
import LoadingSpinner from '../components/shared/LoadingSpinner'
import Alert from '../components/shared/Alert'
import Select from '../components/ui/Select'
import Pagination from '../components/ui/Pagination'

const PAGE_SIZE = 20
const PRICE_PATTERN = /^\d+(\.\d{1,2})?$/

const TYPE_OPTIONS = [
  { value: '', label: 'Alle Typen' },
  { value: 'service', label: 'Dienstleistungen' },
  { value: 'rental', label: 'Vermietungen' },
]

const SORT_OPTIONS = [
  { value: '', label: 'Standard (Neueste)' },
  { value: 'priceAsc', label: 'Preis aufsteigend' },
  { value: 'priceDesc', label: 'Preis absteigend' },
]

const CANTON_OPTIONS = [
  { value: '', label: 'Alle Kantone' },
  ...ACTIVE_CANTONS.map(c => ({ value: c.code, label: `${c.code} – ${c.name}` })),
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
  const [showFilters, setShowFilters] = useState(false)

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
  const categoryOptions = type
    ? [{ value: '', label: 'Alle Kategorien' }, ...(LISTING_CATEGORIES[type] || [])]
    : [{ value: '', label: 'Alle Kategorien' }]

  const fulfillmentOptions = type
    ? FULFILLMENT_BY_TYPE[type] || FULFILLMENT_ALL_OPTIONS
    : FULFILLMENT_ALL_OPTIONS

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">Inserate</h1>
        <p className="text-gray-500">{total} Angebot{total !== 1 ? 'e' : ''} gefunden</p>
      </div>

      {/* Search + Filter Bar */}
      <div className="bg-white rounded-md border border-gray-200 p-4 mb-6 space-y-4">
        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={localSearch}
              onChange={e => setLocalSearch(e.target.value)}
              placeholder="Suche nach Dienstleistungen, Werkzeug, Equipment…"
              className="input pl-9"
            />
          </div>
          <button type="submit" className="btn-primary px-5">Suchen</button>
          <button
            type="button"
            onClick={() => setShowFilters(f => !f)}
            className={`btn-secondary px-4 gap-2 ${showFilters ? 'border-primary-400 text-primary-600' : ''}`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span className="hidden sm:inline">Filter</span>
          </button>
        </form>

        {/* Filters */}
        {showFilters && (
          <div className="space-y-3 pt-3 border-t border-gray-100">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              <Select
                value={type}
                onChange={e => updateParam('type', e.target.value)}
                options={TYPE_OPTIONS}
                placeholder=""
              />
              <Select
                value={category}
                onChange={e => updateParam('category', e.target.value)}
                options={categoryOptions}
                placeholder=""
              />
              <Select
                value={canton}
                onChange={e => updateParam('canton', e.target.value)}
                options={CANTON_OPTIONS}
                placeholder=""
              />
              <Select
                value={fulfillmentType}
                onChange={e => updateParam('fulfillmentType', e.target.value)}
                options={fulfillmentOptions}
                placeholder=""
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <Select
                value={sort}
                onChange={e => updateParam('sort', e.target.value)}
                options={SORT_OPTIONS}
                placeholder=""
              />
              <input
                type="number"
                value={priceInput.minPrice}
                onChange={e => setPriceInput(p => ({ ...p, minPrice: e.target.value }))}
                placeholder="Preis von (CHF)"
                className="input text-sm"
                min="0"
              />
              <input
                type="number"
                value={priceInput.maxPrice}
                onChange={e => setPriceInput(p => ({ ...p, maxPrice: e.target.value }))}
                placeholder="Preis bis (CHF)"
                className="input text-sm"
                min="0"
              />
            </div>
          </div>
        )}

        {/* Active filters */}
        {hasFilters && (
          <div className="flex items-center gap-2 pt-2">
            <span className="text-xs text-gray-500">Aktive Filter:</span>
            <div className="flex flex-wrap gap-1.5">
              {search && <FilterChip label={`Suche: "${search}"`} onRemove={() => { setLocalSearch(''); updateParam('search', '') }} />}
              {type && <FilterChip label={type === 'service' ? 'Dienstleistungen' : 'Vermietungen'} onRemove={() => updateParam('type', '')} />}
              {category && <FilterChip label={getCategoryLabel(category, type)} onRemove={() => updateParam('category', '')} />}
              {canton && <FilterChip label={`Kanton: ${canton}`} onRemove={() => updateParam('canton', '')} />}
              {fulfillmentType && <FilterChip label={getFulfillmentLabel(fulfillmentType)} onRemove={() => updateParam('fulfillmentType', '')} />}
              {minPrice && <FilterChip label={`Ab CHF ${minPrice}`} onRemove={() => updateParam('minPrice', '')} />}
              {maxPrice && <FilterChip label={`Bis CHF ${maxPrice}`} onRemove={() => updateParam('maxPrice', '')} />}
            </div>
            <button onClick={clearFilters} className="text-xs text-red-500 hover:text-red-700 font-medium ml-auto">
              Alle löschen
            </button>
          </div>
        )}
      </div>

      {/* Results */}
      {error && <Alert type="error" message={error} />}

      {loading ? (
        <LoadingSpinner />
      ) : listings.length === 0 ? (
        <div className="text-center py-20">
          <Search className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="font-semibold text-gray-700 mb-2">Keine Inserate gefunden</h3>
          <p className="text-gray-500 text-sm">Versuche es mit anderen Suchbegriffen oder entferne Filter.</p>
          {hasFilters && (
            <button onClick={clearFilters} className="btn-secondary mt-4">Filter zurücksetzen</button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {listings.map(listing => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onChange={changePage} className="mt-10" />
          {totalPages > 1 && (
            <p className="text-center text-sm text-gray-500 mt-3">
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
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary-50 text-primary-700 border border-primary-200 text-xs font-medium">
      {label}
      <button onClick={onRemove} className="hover:text-primary-900" aria-label="Filter entfernen">
        <X className="h-3 w-3" />
      </button>
    </span>
  )
}
