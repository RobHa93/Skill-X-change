import api from './api'

export const authService = {
  async register(data) {
    const res = await api.post('/auth/register', data)
    return res.data
  },

  async login(email, password) {
    const res = await api.post('/auth/login', { email, password })
    return res.data
  },

  async logout() {
    await api.post('/auth/logout')
  },

  async getMe() {
    const res = await api.get('/auth/me')
    return res.data
  },

  async forgotPassword(email) {
    const res = await api.post('/auth/forgot-password', { email })
    return res.data
  },

  async verifyEmail(token) {
    const res = await api.post('/auth/verify-email', { token })
    return res.data
  },

  async resendVerification() {
    const res = await api.post('/auth/resend-verification')
    return res.data
  },

  async resetPassword(token, password) {
    const res = await api.post('/auth/reset-password', { token, password })
    return res.data
  },
}
