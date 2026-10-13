import api from './api'

export const listingService = {
  async getListings(params = {}) {
    const res = await api.get('/listings', { params })
    return res.data
  },

  async getListing(id) {
    const res = await api.get(`/listings/${id}`)
    return res.data
  },

  async createListing(data) {
    const res = await api.post('/listings', data)
    return res.data
  },

  async updateListing(id, data) {
    const res = await api.patch(`/listings/${id}`, data)
    return res.data
  },

  async deleteListing(id) {
    const res = await api.delete(`/listings/${id}`)
    return res.data
  },

  // Eigenes Inserat inkl. inaktiver/gesperrter (für Bearbeiten und Vorschau)
  async getMyListing(id) {
    const res = await api.get(`/users/me/listings/${id}`)
    return res.data
  },

  async getMyListings() {
    const res = await api.get('/users/me/listings')
    return res.data
  },

  // blob: bereits verkleinertes Bild (siehe utils/image.js)
  async uploadImage(listingId, blob, onProgress) {
    const res = await api.post(`/listings/${listingId}/images`, blob, {
      headers: { 'Content-Type': blob.type },
      onUploadProgress: e => onProgress?.(e.total ? Math.round((e.loaded / e.total) * 100) : 0),
    })
    return res.data
  },

  async deleteImage(listingId, imageId) {
    const res = await api.delete(`/listings/${listingId}/images/${imageId}`)
    return res.data
  },

  async sendContact(listingId, data) {
    const res = await api.post(`/listings/${listingId}/contact`, data)
    return res.data
  },
}
