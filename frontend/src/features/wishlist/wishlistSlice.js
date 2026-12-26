import { createSlice } from '@reduxjs/toolkit'
import { safeStorageGet, safeStorageSet } from '@/utils/formatters'

const STORAGE_KEY = 'bazaara_wishlist_v1'

const initialState = {
  items: safeStorageGet(STORAGE_KEY, []),
}

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    toggleWishlist(state, action) {
      const product = action.payload
      const exists = state.items.some((p) => p._id === product._id)
      if (exists) {
        state.items = state.items.filter((p) => p._id !== product._id)
      } else {
        state.items.unshift(product)
      }
      safeStorageSet(STORAGE_KEY, state.items)
    },
    removeFromWishlist(state, action) {
      state.items = state.items.filter((p) => p._id !== action.payload)
      safeStorageSet(STORAGE_KEY, state.items)
    },
    clearWishlist(state) {
      state.items = []
      safeStorageSet(STORAGE_KEY, state.items)
    },
  },
})

export const { toggleWishlist, removeFromWishlist, clearWishlist } = wishlistSlice.actions
export const selectWishlistItems = (state) => state.wishlist.items
export const selectIsWishlisted = (productId) => (state) =>
  state.wishlist.items.some((p) => p._id === productId)

export default wishlistSlice.reducer
