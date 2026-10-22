import { useEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

// Eine neu geöffnete Seite beginnt oben. Zurück/Vorwärts (POP) behält die Position des Browsers;
// Änderungen nur an der Query (z. B. Filter) scrollen nicht.
export default function ScrollToTop() {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()

  useEffect(() => {
    if (navigationType !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, navigationType])

  return null
}
