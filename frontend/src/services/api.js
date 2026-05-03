import axios from 'axios'

// baseURL bo'sh string — Vite proxy /api/* so'rovlarni
// http://127.0.0.1:8000 ga yo'naltiradi
// Bu 192.168.111.1:5173 dan ishlayotganda ham to'g'ri ishlaydi
const api = axios.create({
  baseURL: '',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: false,
})

// Har bir so'rovga auth token qo'shish
api.interceptors.request.use((config) => {
  const raw = localStorage.getItem('auth-store')
  if (raw) {
    try {
      const { state } = JSON.parse(raw)
      if (state?.token) {
        config.headers.Authorization = `Token ${state.token}`
      }
    } catch (_) {}
  }
  return config
})

// 401 xatosini global ushlash
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('auth-store')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api