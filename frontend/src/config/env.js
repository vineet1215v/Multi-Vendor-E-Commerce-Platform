const resolveDefaultApiUrl = () => {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('.onrender.com')) {
    return 'https://bazaara-backend.onrender.com/api'
  }
  return 'http://localhost:5000/api'
}

export const env = {
  apiUrl: resolveDefaultApiUrl(),
  dataMode: import.meta.env.VITE_DATA_MODE || 'mock', // 'mock' | 'api' | 'hybrid'
  appName: import.meta.env.VITE_APP_NAME || 'Bazaara',
  currency: import.meta.env.VITE_CURRENCY || 'INR',
  locale: import.meta.env.VITE_DEFAULT_LOCALE || 'en-IN',
  enableAiAssistant:
    String(import.meta.env.VITE_ENABLE_AI_ASSISTANT ?? 'true') === 'true',
  enableRealtimeNotifications:
    String(import.meta.env.VITE_ENABLE_REALTIME_NOTIFICATIONS ?? 'false') === 'true',
}

export const shouldUseRealApi = (domain) => {
  if (env.dataMode === 'api') return true
  if (env.dataMode === 'hybrid') {
    return ['auth', 'products', 'categories', 'orders', 'cart', 'wishlist', 'reviews', 'coupons'].includes(domain)
  }
  return false
}
