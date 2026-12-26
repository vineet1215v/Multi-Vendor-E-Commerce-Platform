// Access token is intentionally kept in memory only — never in localStorage.
// Refresh tokens live exclusively in HttpOnly cookies set by the backend.
let inMemoryAccessToken = null

export const tokenStore = {
  get() {
    return inMemoryAccessToken
  },
  set(token) {
    inMemoryAccessToken = token || null
  },
  clear() {
    inMemoryAccessToken = null
  },
}
