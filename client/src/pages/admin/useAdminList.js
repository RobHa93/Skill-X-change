import { useCallback, useEffect, useState } from 'react'

export const ADMIN_PAGE_SIZE = 25

// Gemeinsame Listenlogik für die Admin-Seiten: Suche (verzögert), Filter und Paginierung.
// fetchPage({ page, limit, search, ...filters }) muss { items, total } liefern.
export function useAdminList(fetchPage, filters = {}) {
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [initialLoading, setInitialLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const filterKey = JSON.stringify(filters)

  // Suche erst nach kurzer Tipp-Pause auslösen
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 350)
    return () => clearTimeout(timer)
  }, [searchInput])

  // Filterwechsel beginnt wieder auf Seite 1
  useEffect(() => { setPage(1) }, [filterKey])

  const load = useCallback(async () => {
    setRefreshing(true)
    try {
      const params = { page, limit: ADMIN_PAGE_SIZE, ...JSON.parse(filterKey) }
      if (search) params.search = search
      const { items, total } = await fetchPage(params)
      setItems(items)
      setTotal(total)
      setError('')
    } catch {
      setError('Daten konnten nicht geladen werden.')
    } finally {
      setInitialLoading(false)
      setRefreshing(false)
    }
  }, [fetchPage, page, search, filterKey])

  useEffect(() => { load() }, [load])

  return {
    items, setItems, total, page, setPage,
    totalPages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)),
    searchInput, setSearchInput,
    initialLoading, refreshing, error, setError, reload: load,
  }
}
