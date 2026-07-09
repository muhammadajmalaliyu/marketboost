import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' }
})

// Attach token automatically
api.interceptors.request.use(config => {
  const adminToken  = localStorage.getItem('mb_admin_token')
  const traderToken = localStorage.getItem('mb_trader_token')
  const token = adminToken || traderToken
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('mb_admin_token')
      localStorage.removeItem('mb_trader_token')
      window.location.href = '/'
    }
    return Promise.reject(err)
  }
)

export default api
