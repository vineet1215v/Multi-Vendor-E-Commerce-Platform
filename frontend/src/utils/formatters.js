import { format, formatDistanceToNow, isValid } from 'date-fns'

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const inrDecimalFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatCurrency(amount, { decimals = false } = {}) {
  const num = Number(amount) || 0
  return decimals ? inrDecimalFormatter.format(num) : inrFormatter.format(num)
}

export function formatCompactNumber(value) {
  const num = Number(value) || 0
  if (num >= 10000000) return `${(num / 10000000).toFixed(1)}Cr`
  if (num >= 100000) return `${(num / 100000).toFixed(1)}L`
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
  return String(num)
}

export function getDiscountPercent(price, discountedPrice) {
  if (!price || !discountedPrice || discountedPrice >= price) return 0
  return Math.round(((price - discountedPrice) / price) * 100)
}

export function getEffectivePrice(product) {
  if (!product) return 0
  if (
    product.discountedPrice != null &&
    product.discountedPrice > 0 &&
    product.discountedPrice < product.price
  ) {
    return product.discountedPrice
  }
  return product.price
}

export function formatDate(dateInput, pattern = 'dd MMM yyyy') {
  if (!dateInput) return '—'
  const d = new Date(dateInput)
  return isValid(d) ? format(d, pattern) : '—'
}

export function formatRelativeTime(dateInput) {
  if (!dateInput) return ''
  const d = new Date(dateInput)
  return isValid(d) ? formatDistanceToNow(d, { addSuffix: true }) : ''
}

export function getPasswordStrength(password = '') {
  let score = 0
  if (password.length >= 8) score += 1
  if (password.length >= 12) score += 1
  if (/[A-Z]/.test(password)) score += 1
  if (/[0-9]/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1

  if (!password) return { score: 0, label: '', color: 'bg-slate-200' }
  if (score <= 2) return { score: 1, label: 'Weak', color: 'bg-red-500' }
  if (score === 3) return { score: 2, label: 'Fair', color: 'bg-amber-500' }
  if (score === 4) return { score: 3, label: 'Good', color: 'bg-blue-500' }
  return { score: 4, label: 'Strong', color: 'bg-emerald-500' }
}

export function safeStorageGet(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function safeStorageSet(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function safeStorageRemove(key) {
  try {
    window.localStorage.removeItem(key)
  } catch {
    // Ignore
  }
}
