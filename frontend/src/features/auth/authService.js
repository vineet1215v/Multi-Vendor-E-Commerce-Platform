import axiosInstance from '@/services/api/axiosInstance'
import { tokenStore } from '@/services/api/tokenStore'
import { shouldUseRealApi } from '@/config/env'
import { MOCK_DELAY } from '@/services/mock/mockEntities'
import { mockDb } from '@/services/mock/mockDb'
import { safeStorageGet, safeStorageRemove, safeStorageSet } from '@/utils/formatters'

const DEMO_SESSION_KEY = 'bazaara_mock_session_v1'

// Explicit note: Demo accounts are only used when VITE_DATA_MODE=mock.
// Real backend authentication uses JWT access token (in-memory) + HttpOnly refresh cookie.
export const DEMO_ACCOUNTS = [
  {
    label: 'Customer',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@example.in',
    role: 'customer',
    note: 'Browse, cart, checkout & orders',
  },
  {
    label: 'Seller',
    name: 'CraftNest Studio',
    email: 'seller@craftnest.in',
    role: 'seller',
    note: 'Manage products, stock & sales',
  },
  {
    label: 'Admin',
    name: 'Vikram Kulkarni',
    email: 'admin@bazaara.in',
    role: 'admin',
    note: 'Platform analytics & moderation',
  },
]

export const authService = {
  isMockMode() {
    return !shouldUseRealApi('auth')
  },

  async register({ name, email, password }) {
    if (!this.isMockMode()) {
      const res = await axiosInstance.post('/auth/register', { name, email, password })
      return res.data
    }

    await MOCK_DELAY(350)
    const users = mockDb.getUsers()
    const normalizedEmail = email.trim().toLowerCase()
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw { status: 409, message: 'Email is already registered.' }
    }

    const newUser = {
      _id: `mock-user-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      role: 'customer', // Registration never grants seller/admin role
      status: 'active',
      isEmailVerified: false,
      createdAt: new Date().toISOString(),
      ordersCount: 0,
      totalSpent: 0,
    }
    mockDb.saveUsers([newUser, ...users])
    return {
      success: true,
      message: 'Registration successful (mock mode). Please verify your email.',
      data: { user: newUser },
    }
  },

  async login({ email, password }) {
    if (!this.isMockMode()) {
      const res = await axiosInstance.post('/auth/login', { email, password })
      const accessToken = res.data?.data?.accessToken
      if (accessToken) tokenStore.set(accessToken)
      return res.data
    }

    await MOCK_DELAY(300)
    if (!password || password.length < 4) {
      throw { status: 401, message: 'Invalid email or password.' }
    }
    const normalizedEmail = email.trim().toLowerCase()
    const users = mockDb.getUsers()
    const matched = users.find((u) => u.email.toLowerCase() === normalizedEmail)

    if (!matched) {
      throw {
        status: 401,
        message: 'Account not found in mock database. Use a demo account below or register.',
      }
    }

    const safeUser = {
      _id: matched._id,
      name: matched.name,
      email: matched.email,
      role: matched.role,
      isEmailVerified: matched.isEmailVerified,
      storeName: matched.storeName,
    }
    safeStorageSet(DEMO_SESSION_KEY, safeUser)
    return {
      success: true,
      message: 'Signed in (mock session)',
      data: { user: safeUser, isMock: true },
    }
  },

  async restoreSession() {
    if (!this.isMockMode()) {
      // Attempt silent refresh using HttpOnly cookie
      const refreshRes = await axiosInstance.post('/auth/refresh')
      const newAccessToken = refreshRes.data?.data?.accessToken
      if (!newAccessToken) return null
      tokenStore.set(newAccessToken)
      const meRes = await axiosInstance.get('/auth/me')
      return meRes.data?.data?.user || null
    }

    return safeStorageGet(DEMO_SESSION_KEY, null)
  },

  async logout() {
    if (!this.isMockMode()) {
      try {
        await axiosInstance.post('/auth/logout')
      } finally {
        tokenStore.clear()
      }
      return
    }
    await MOCK_DELAY(120)
    tokenStore.clear()
    safeStorageRemove(DEMO_SESSION_KEY)
  },

  async forgotPassword({ email }) {
    if (!this.isMockMode()) {
      const res = await axiosInstance.post('/auth/forgot-password', { email })
      return res.data
    }
    await MOCK_DELAY(300)
    return {
      success: true,
      message:
        'If an account with that email exists, password reset instructions have been sent (mock mode — no email dispatched).',
    }
  },

  async resetPassword({ token, newPassword }) {
    if (!this.isMockMode()) {
      const res = await axiosInstance.post('/auth/reset-password', { token, newPassword })
      return res.data
    }
    await MOCK_DELAY(300)
    if (!token || token.length < 4) {
      throw { status: 400, message: 'Invalid or expired reset token.' }
    }
    return {
      success: true,
      message: 'Password reset successfully (mock mode). You may now sign in.',
    }
  },

  async verifyEmail({ token }) {
    if (!this.isMockMode()) {
      const res = await axiosInstance.post('/auth/verify-email', { token })
      return res.data
    }
    await MOCK_DELAY(450)
    if (!token || token === 'invalid') {
      throw { status: 400, message: 'Invalid or expired verification token.' }
    }
    return {
      success: true,
      message: 'Email verified successfully (mock mode).',
      data: { isEmailVerified: true },
    }
  },

  async resendVerification({ email }) {
    if (!this.isMockMode()) {
      const res = await axiosInstance.post('/auth/resend-verification', { email })
      return res.data
    }
    await MOCK_DELAY(300)
    return {
      success: true,
      message: 'Mock verification code resent. Use 123456.',
      data: { cooldownSeconds: 60 },
    }
  },

  async requestOtp({ email, purpose = 'login' }) {
    if (!this.isMockMode()) {
      const res = await axiosInstance.post('/auth/otp/request', { email, purpose })
      return res.data
    }
    await MOCK_DELAY(300)
    return {
      success: true,
      message: 'Mock OTP sent. Use 123456.',
      data: { cooldownSeconds: 60 },
    }
  },

  async verifyOtp({ email, otp, purpose = 'login' }) {
    if (!this.isMockMode()) {
      const res = await axiosInstance.post('/auth/otp/verify', { email, otp, purpose })
      const accessToken = res.data?.data?.accessToken
      if (accessToken) tokenStore.set(accessToken)
      return res.data
    }
    await MOCK_DELAY(400)
    if (otp === '123456') {
      const normalizedEmail = (email || '').trim().toLowerCase()
      const matched = mockDb.getUsers().find((u) => u.email.toLowerCase() === normalizedEmail) || mockDb.getUsers()[0]
      const safeUser = {
        _id: matched._id,
        name: matched.name,
        email: matched.email,
        role: matched.role,
        isEmailVerified: true,
      }
      safeStorageSet(DEMO_SESSION_KEY, safeUser)
      return {
        success: true,
        message: 'OTP verified successfully (mock mode).',
        data: { user: safeUser, isMock: true },
      }
    }
    throw { status: 400, message: 'Invalid OTP. For mock testing, enter 123456.' }
  },
}
