import { createSlice } from '@reduxjs/toolkit'
import { DELIVERY_LOCATIONS } from '@/constants/marketplace'
import { safeStorageGet, safeStorageSet } from '@/utils/formatters'

const LOCATION_KEY = 'bazaara_location_v1'
const THEME_KEY = 'bazaara_theme_v1'

const initialState = {
  location: safeStorageGet(LOCATION_KEY, DELIVERY_LOCATIONS[0]),
  theme: safeStorageGet(THEME_KEY, 'light'),
  aiAssistantOpen: false,
  quickViewProduct: null,
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setLocation(state, action) {
      state.location = action.payload
      safeStorageSet(LOCATION_KEY, action.payload)
    },
    toggleTheme(state) {
      state.theme = state.theme === 'light' ? 'dark' : 'light'
      safeStorageSet(THEME_KEY, state.theme)
    },
    setAiAssistantOpen(state, action) {
      state.aiAssistantOpen = Boolean(action.payload)
    },
    setQuickViewProduct(state, action) {
      state.quickViewProduct = action.payload || null
    },
  },
})

export const { setLocation, toggleTheme, setAiAssistantOpen, setQuickViewProduct } =
  uiSlice.actions
export default uiSlice.reducer
