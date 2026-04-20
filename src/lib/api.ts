import axios from 'axios'

/** En dev, Vite proxy `/api` → backend. En prod, définir `VITE_API_BASE_URL` (ex. https://api.mondomaine.com/api). */
const baseURL = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') ?? '/api'

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30_000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default api
