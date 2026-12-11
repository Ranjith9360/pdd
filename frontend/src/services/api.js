import axios from 'axios'

<<<<<<< HEAD
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'
=======
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://pdd-backend-3clv.onrender.com/api'
>>>>>>> 0e07aaab44ed0a43a38a07b7c52f8f589445ca2c


// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'bypass-tunnel-reminder': 'true',
  }
})

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle responses
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('authToken')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

/**
 * Generic API call function
 * @param {string} endpoint - API endpoint path
 * @param {string} method - HTTP method (GET, POST, PUT, DELETE, etc.)
 * @param {object} data - Request data (for POST/PUT)
 * @returns {Promise} Response data
 */
export const apiCall = async (endpoint, method = 'GET', data = null) => {
  try {
    const config = {
      method,
      url: endpoint,
    }

    if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      config.data = data
    }

    const response = await apiClient(config)
    return response
  } catch (error) {
    throw error
  }
}

export default apiClient

