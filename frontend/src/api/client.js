import axios from 'axios'

/**
 * HOW THE PROXY WORKS:
 *
 *  Frontend calls:  POST /api/screen
 *  Vite strips /api: POST http://127.0.0.1:8000/screen
 *  FastAPI receives: POST /screen  ✓
 *
 * If your FastAPI routes are prefixed with /api (e.g. @app.post("/api/screen")),
 * change baseURL below to '/' and update screening.js paths to '/api/screen' etc.
 */
const api = axios.create({
  baseURL: '/api',          // Vite proxy strips this → hits FastAPI at /
  timeout: 120_000,
  headers: { Accept: 'application/json' },
})

api.interceptors.request.use((config) => {
  console.debug('[API request]', config.method?.toUpperCase(), config.url)
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status
    const detail = err.response?.data?.detail

    // FastAPI validation errors come as an array
    let msg = 'An unexpected error occurred.'
    if (Array.isArray(detail)) {
      msg = detail.map((d) => d.msg).join(', ')
    } else if (typeof detail === 'string') {
      msg = detail
    } else if (err.response?.data?.message) {
      msg = err.response.data.message
    } else if (err.message) {
      msg = err.message
    }

    if (status === 404) msg = `Endpoint not found (${err.config?.url}). Check your backend is running on port 8000.`
    if (status === 422) msg = `Invalid request: ${msg}`
    if (err.code === 'ECONNREFUSED') msg = 'Cannot connect to backend. Is FastAPI running on port 8000?'

    console.error('[API error]', status, msg)
    return Promise.reject(new Error(msg))
  }
)

export default api