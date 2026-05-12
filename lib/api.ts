import axios from 'axios'

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
})

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
  // Only runs in browser (not during SSR)
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('yari_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

// Handle 401 globally — token expired or invalid
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('yari_token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
