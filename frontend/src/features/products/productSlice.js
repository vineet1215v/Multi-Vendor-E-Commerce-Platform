import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { productService } from './productService'
import { safeStorageGet, safeStorageSet } from '@/utils/formatters'

const RECENT_KEY = 'bazaara_recently_viewed_v1'

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (params, { rejectWithValue }) => {
    try {
      return await productService.getProducts(params)
    } catch (err) {
      return rejectWithValue(err?.message || 'Failed to load products.')
    }
  }
)

const initialState = {
  items: [],
  meta: { totalProducts: 0, currentPage: 1, totalPages: 1, limit: 12 },
  loading: false,
  error: null,
  recentlyViewed: safeStorageGet(RECENT_KEY, []),
}

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    trackRecentlyViewed(state, action) {
      const product = action.payload
      if (!product?._id) return
      const filtered = state.recentlyViewed.filter((p) => p._id !== product._id)
      state.recentlyViewed = [product, ...filtered].slice(0, 8)
      safeStorageSet(RECENT_KEY, state.recentlyViewed)
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload.data
        state.meta = action.payload.meta
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export const { trackRecentlyViewed } = productSlice.actions
export default productSlice.reducer
