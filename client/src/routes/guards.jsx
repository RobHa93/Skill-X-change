import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/shared/LoadingSpinner'
import { isAdminUser } from '../utils/helpers'

// Nach dem Login zurück zur ursprünglich aufgerufenen Seite
function redirectToLogin(location) {
  return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
}

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <LoadingSpinner fullPage />
  if (!user) return redirectToLogin(location)
  return children
}

export function AdminRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <LoadingSpinner fullPage />
  if (!user) return redirectToLogin(location)
  if (!isAdminUser(user)) return <Navigate to="/dashboard" replace />
  return children
}

export function GuestRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingSpinner fullPage />
  if (user) return <Navigate to="/dashboard" replace />
  return children
}
