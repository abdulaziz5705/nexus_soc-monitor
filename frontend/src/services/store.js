import api from './api'

export const storeService = {
  getCategories: () => api.get('/api/store/categories/'),
  getProducts: (params = {}) => api.get('/api/store/products/', { params }),
  getProduct: (id) => api.get(`/api/store/products/${id}/`),

  getCart: () => api.get('/api/store/cart/'),
  addToCart: (payload) => api.post('/api/store/cart/add/', payload),
  updateCartItem: (itemId, payload) => api.patch(`/api/store/cart/items/${itemId}/`, payload),
  removeCartItem: (itemId) => api.delete(`/api/store/cart/items/${itemId}/remove/`),

  getOrders: () => api.get('/api/store/orders/'),
  createOrder: (payload) => api.post('/api/store/orders/', payload),
}