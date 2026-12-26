import axios from 'axios'
import { env } from '@/config/env'
import { tokenStore } from './tokenStore'
import { normalizeApiError } from './errorNormalizer'

export const axiosInstance = axios.create({
  baseURL: env.apiUrl,
  withCredentials: true,
  timeout: 45000, // Allows Render free-tier cold start without premature timeout
  headers: {
    'Content-Type': 'application/json',
  },
})

let isRefreshing = false
let failedQueue = []
let onSessionExpiredCallback = null

export function setSessionExpiredHandler(callback) {
  onSessionExpiredCallback = callback
}

function processQueue(error, token = null) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error)
    else resolve(token)
  })
  failedQueue = []
}

axiosInstance.interceptors.request.use(
  (config) => {
    const token = tokenStore.get()
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(normalizeApiError(error))
)

const AUTH_SKIP_REFRESH_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/logout',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/verify-email',
]

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const status = error.response?.status
    const reqUrl = originalRequest?.url || ''
    const shouldSkipRefresh = AUTH_SKIP_REFRESH_PATHS.some((p) => reqUrl.includes(p))

    if (status === 401 && !originalRequest?._retry && !shouldSkipRefresh) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then((newToken) => {
          originalRequest.headers.Authorization = `Bearer ${newToken}`
          return axiosInstance(originalRequest)
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const res = await axiosInstance.post('/auth/refresh')
        const newAccessToken = res.data?.data?.accessToken
        if (!newAccessToken) throw new Error('No access token returned')
        tokenStore.set(newAccessToken)
        processQueue(null, newAccessToken)
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
        return axiosInstance(originalRequest)
      } catch (refreshError) {
        tokenStore.clear()
        processQueue(refreshError, null)
        if (onSessionExpiredCallback) onSessionExpiredCallback()
        return Promise.reject(normalizeApiError(refreshError))
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(normalizeApiError(error))
  }
)

export default axiosInstance
