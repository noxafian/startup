import axios from 'axios'

// create the axios instance with base URL from env
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 30000, // 30 second timeout
})

// attach the auth token to every request automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('nexafian_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// handle 401 responses globally - redirect to login
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // token expired or invalid - clear storage and redirect
      localStorage.removeItem('nexafian_token')
      localStorage.removeItem('nexafian_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default API
