import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: false,
})

// Endpunkte, bei denen ein 401 eine normale Antwort ist (z. B. falsches Passwort) –
// hier wird nur die Fehlermeldung angezeigt, keine Sitzung beendet.
const AUTH_ENDPOINTS = ['/auth/login', '/auth/register', '/auth/forgot-password', '/auth/reset-password']

export const SESSION_ENDED_EVENT = 'auth:session-ended'

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Abgelaufene/ungültige Sitzung: Token entfernen und den AuthContext informieren.
// Kein window.location-Reload – die Weiterleitung übernimmt der Router (ProtectedRoute).
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const url = error.config?.url || ''
    const sentToken = Boolean(error.config?.headers?.Authorization)
    const isAuthEndpoint = AUTH_ENDPOINTS.some(endpoint => url.startsWith(endpoint))

    if (status === 401 && sentToken && !isAuthEndpoint) {
      localStorage.removeItem('token')
      window.dispatchEvent(new CustomEvent(SESSION_ENDED_EVENT, {
        detail: { code: error.response?.data?.code || 'SESSION_EXPIRED' },
      }))
    }
    return Promise.reject(error)
  }
)

export default api
