import { configureStore } from '@reduxjs/toolkit'
import authReducer, { forceSessionExpired } from '@/features/auth/authSlice'
import cartReducer from '@/features/cart/cartSlice'
import wishlistReducer from '@/features/wishlist/wishlistSlice'
import productReducer from '@/features/products/productSlice'
import notificationReducer from '@/features/notifications/notificationSlice'
import uiReducer from './uiSlice'
import { setSessionExpiredHandler } from '@/services/api/axiosInstance'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
    products: productReducer,
    notifications: notificationReducer,
    ui: uiReducer,
  },
})

// Notify Redux when Axios interceptor exhausts refresh attempts
setSessionExpiredHandler(() => {
  store.dispatch(forceSessionExpired())
})

export default store
