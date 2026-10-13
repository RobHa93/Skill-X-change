import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { authService } from '../services/auth.service'
import { SESSION_ENDED_EVENT } from '../services/api'
import { isAdminUser } from '../utils/helpers'

const AuthContext = createContext(null)

const SESSION_NOTICES = {
  ACCOUNT_BLOCKED: 'Dein Konto wurde gesperrt. Bitte kontaktiere den Support.',
  SESSION_EXPIRED: 'Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.',
  INVALID_TOKEN: 'Deine Sitzung ist nicht mehr gültig. Bitte melde dich erneut an.',
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  // Hinweis für die Login-Seite, warum die Sitzung beendet wurde
  const [sessionNotice, setSessionNotice] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      setLoading(false)
      return
    }
    authService.getMe()
      .then(({ user }) => setUser(user))
      .catch(() => {}) // 401 räumt der API-Interceptor auf; bei Netzwerkfehlern bleibt das Token erhalten
      .finally(() => setLoading(false))
  }, [])

  // Sitzung vom Server beendet (abgelaufen, gesperrt, Passwort geändert)
  useEffect(() => {
    function handleSessionEnded(event) {
      setUser(null)
      setSessionNotice(SESSION_NOTICES[event.detail?.code] || SESSION_NOTICES.SESSION_EXPIRED)
    }
    // Logout/Login in einem anderen Tab
    function handleStorage(event) {
      if (event.key === 'token' && !event.newValue) setUser(null)
    }
    window.addEventListener(SESSION_ENDED_EVENT, handleSessionEnded)
    window.addEventListener('storage', handleStorage)
    return () => {
      window.removeEventListener(SESSION_ENDED_EVENT, handleSessionEnded)
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  async function login(email, password) {
    const { token, user } = await authService.login(email, password)
    localStorage.setItem('token', token)
    setSessionNotice('')
    setUser(user)
    return user
  }

  async function register(data) {
    const { token, user } = await authService.register(data)
    localStorage.setItem('token', token)
    setSessionNotice('')
    setUser(user)
    return user
  }

  // notice: optionaler Hinweis für die Login-Seite; skipServer z. B. nach Kontolöschung
  function logout({ notice = '', skipServer = false } = {}) {
    if (!skipServer) authService.logout().catch(() => {})
    localStorage.removeItem('token')
    setSessionNotice(notice)
    setUser(null)
  }

  // Nach Passwortänderung: neues Token übernehmen (alte Tokens sind serverseitig ungültig)
  function replaceToken(token) {
    localStorage.setItem('token', token)
  }

  // Nach Profiländerungen den aktuellen Stand übernehmen (Navbar, Dashboard usw.)
  const updateUser = useCallback((nextUser) => setUser(nextUser), [])

  function isAdmin() {
    return isAdminUser(user)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isAdmin, updateUser, replaceToken, sessionNotice }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
