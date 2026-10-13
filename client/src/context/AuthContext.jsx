import { createContext, useContext, useEffect, useState } from 'react'
import { authService } from '../services/auth.service'
import { isAdminUser } from '../utils/helpers'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      setLoading(false)
      return
    }
    authService.getMe()
      .then(({ user }) => setUser(user))
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false))
  }, [])

  async function login(email, password) {
    const { token, user } = await authService.login(email, password)
    localStorage.setItem('token', token)
    setUser(user)
    return user
  }

  async function register(data) {
    const { token, user } = await authService.register(data)
    localStorage.setItem('token', token)
    setUser(user)
    return user
  }

  function logout() {
    authService.logout().catch(() => {})
    localStorage.removeItem('token')
    setUser(null)
  }

  function isAdmin() {
    return isAdminUser(user)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isAdmin }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
