import { ChevronLeft, ChevronRight } from 'lucide-react'

// Seitenzahlen mit Auslassungen, z. B. 1 … 4 5 6 … 12
function pageItems(page, totalPages) {
  const pages = new Set([1, totalPages, page - 1, page, page + 1])
  const sorted = [...pages].filter(p => p >= 1 && p <= totalPages).sort((a, b) => a - b)
  const items = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) items.push(`gap-${p}`)
    items.push(p)
  })
  return items
}

export default function Pagination({ page, totalPages, onChange, className = '' }) {
  if (totalPages <= 1) return null

  const baseBtn = 'inline-flex h-9 min-w-9 items-center justify-center rounded-full px-3 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500'

  return (
    <nav className={`flex items-center justify-center gap-1 ${className}`} aria-label="Seitennavigation">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className={`${baseBtn} text-gray-600 hover:bg-primary-50 disabled:opacity-40 disabled:hover:bg-transparent`}
        aria-label="Vorherige Seite"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {pageItems(page, totalPages).map(item =>
        typeof item === 'string' ? (
          <span key={item} className="px-1 text-gray-400" aria-hidden="true">…</span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-current={item === page ? 'page' : undefined}
            className={`${baseBtn} ${item === page ? 'bg-primary-700 text-white' : 'text-gray-700 hover:bg-primary-50'}`}
          >
            {item}
          </button>
        )
      )}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        className={`${baseBtn} text-gray-600 hover:bg-primary-50 disabled:opacity-40 disabled:hover:bg-transparent`}
        aria-label="Nächste Seite"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  )
}
