import api from './api'

export const adminService = {
  async getUsers(params = {}) {
    const res = await api.get('/admin/users', { params })
    return res.data
  },

  async updateUser(id, data) {
    const res = await api.patch(`/admin/users/${id}`, data)
    return res.data
  },

  async blockUser(id) {
    const res = await api.patch(`/admin/users/${id}/block`)
    return res.data
  },

  async getListings(params = {}) {
    const res = await api.get('/admin/listings', { params })
    return res.data
  },

  async updateListing(id, data) {
    const res = await api.patch(`/admin/listings/${id}`, data)
    return res.data
  },

  async promoteListing(id, data) {
    const res = await api.patch(`/admin/listings/${id}/promote`, data)
    return res.data
  },
}
