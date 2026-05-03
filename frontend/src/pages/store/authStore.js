import api from './api'

export const socAuthService = {
  login: (data) => api.post('/security/login/', data),
}