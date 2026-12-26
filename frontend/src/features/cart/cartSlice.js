import { createSelector, createSlice } from '@reduxjs/toolkit'
import { getEffectivePrice, safeStorageGet, safeStorageSet } from '@/utils/formatters'

const CART_STORAGE_KEY = 'bazaara_cart_v1'
const SAVED_STORAGE_KEY = 'bazaara_saved_for_later_v1'

function makeItemKey(productId, color = '', size = '') {
  return `${productId}__${color}__${size}`
}

function buildCartItem(product, quantity = 1, variant = {}) {
  const color = variant.color || product.colors?.[0] || ''
  const size = variant.size || product.sizes?.[0] || ''
  return {
    key: makeItemKey(product._id, color, size),
    productId: product._id,
    name: product.name,
    brand: product.brand || '',
    sku: product.sku || '',
    image: product.images?.[0] || '',
    mrp: product.price,
    price: getEffectivePrice(product),
    quantity: Math.max(1, Number(quantity) || 1),
    stock: product.stock ?? 99,
    color,
    size,
    sellerId: product.seller?._id || 'marketplace',
    sellerName: product.seller?.name || 'Bazaara Marketplace',
  }
}

const initialState = {
  items: safeStorageGet(CART_STORAGE_KEY, []),
  savedForLater: safeStorageGet(SAVED_STORAGE_KEY, []),
}

function persist(state) {
  safeStorageSet(CART_STORAGE_KEY, state.items)
  safeStorageSet(SAVED_STORAGE_KEY, state.savedForLater)
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action) {
      const { product, quantity = 1, variant = {} } = action.payload
      const candidate = buildCartItem(product, quantity, variant)
      const existing = state.items.find((i) => i.key === candidate.key)
      if (existing) {
        existing.quantity = Math.min(existing.stock || 99, existing.quantity + candidate.quantity)
      } else {
        state.items.push(candidate)
      }
      persist(state)
    },
    updateCartQuantity(state, action) {
      const { key, quantity } = action.payload
      const target = state.items.find((i) => i.key === key)
      if (!target) return
      const next = Math.max(1, Math.min(target.stock || 99, Number(quantity) || 1))
      target.quantity = next
      persist(state)
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((i) => i.key !== action.payload)
      persist(state)
    },
    saveForLater(state, action) {
      const item = state.items.find((i) => i.key === action.payload)
      if (!item) return
      state.items = state.items.filter((i) => i.key !== action.payload)
      if (!state.savedForLater.some((s) => s.key === item.key)) {
        state.savedForLater.unshift(item)
      }
      persist(state)
    },
    moveSavedToCart(state, action) {
      const item = state.savedForLater.find((s) => s.key === action.payload)
      if (!item) return
      state.savedForLater = state.savedForLater.filter((s) => s.key !== action.payload)
      const existing = state.items.find((i) => i.key === item.key)
      if (existing) {
        existing.quantity = Math.min(existing.stock || 99, existing.quantity + item.quantity)
      } else {
        state.items.push(item)
      }
      persist(state)
    },
    removeSavedItem(state, action) {
      state.savedForLater = state.savedForLater.filter((s) => s.key !== action.payload)
      persist(state)
    },
    clearCart(state) {
      state.items = []
      persist(state)
    },
  },
})

export const {
  addToCart,
  updateCartQuantity,
  removeFromCart,
  saveForLater,
  moveSavedToCart,
  removeSavedItem,
  clearCart,
} = cartSlice.actions

export const selectCartItems = (state) => state.cart.items
export const selectSavedItems = (state) => state.cart.savedForLater

export const selectCartCount = createSelector([selectCartItems], (items) =>
  items.reduce((sum, item) => sum + item.quantity, 0)
)

export const selectCartTotals = createSelector([selectCartItems], (items) => {
  const mrpTotal = items.reduce((sum, i) => sum + (i.mrp || i.price) * i.quantity, 0)
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const discount = Math.max(0, mrpTotal - subtotal)
  const shipping = subtotal === 0 || subtotal >= 999 ? 0 : 99
  const total = subtotal + shipping
  return { mrpTotal, subtotal, discount, shipping, total }
})

export const selectCartGroupedBySeller = createSelector([selectCartItems], (items) => {
  const groups = new Map()
  for (const item of items) {
    const id = item.sellerId || 'marketplace'
    if (!groups.has(id)) {
      groups.set(id, {
        sellerId: id,
        sellerName: item.sellerName || 'Bazaara Marketplace',
        items: [],
        subtotal: 0,
      })
    }
    const group = groups.get(id)
    group.items.push(item)
    group.subtotal += item.price * item.quantity
  }
  return Array.from(groups.values())
})

export default cartSlice.reducer
