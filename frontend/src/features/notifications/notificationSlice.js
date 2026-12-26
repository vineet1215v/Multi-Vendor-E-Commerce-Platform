import { createSlice } from '@reduxjs/toolkit'
import { MOCK_NOTIFICATIONS } from '@/services/mock/mockCommerce'

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    items: MOCK_NOTIFICATIONS,
  },
  reducers: {
    markAllRead(state) {
      state.items.forEach((n) => {
        n.read = true
      })
    },
    markRead(state, action) {
      const target = state.items.find((n) => n.id === action.payload)
      if (target) target.read = true
    },
    // Future integration boundary for Socket.IO / WebSocket live events
    pushNotification(state, action) {
      state.items.unshift({
        id: `n-${Date.now()}`,
        read: false,
        createdAt: new Date().toISOString(),
        ...action.payload,
      })
    },
  },
})

export const { markAllRead, markRead, pushNotification } = notificationSlice.actions
export const selectUnreadCount = (state) =>
  state.notifications.items.filter((n) => !n.read).length

export default notificationSlice.reducer
