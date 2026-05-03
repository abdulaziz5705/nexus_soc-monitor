import api from './api'

export const socAuthService = {
  login: (credentials) => api.post('/api/security/login/', credentials),
  logout: () => api.post('/api/security/logout/'),
}