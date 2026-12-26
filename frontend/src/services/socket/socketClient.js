import { io } from 'socket.io-client'
import { env } from '@/config/env'
import { tokenStore } from '@/services/api/tokenStore'

let socket = null

const getSocketOrigin = () => {
  try {
    const url = new URL(env.apiUrl)
    return url.origin
  } catch {
    return 'http://localhost:5000'
  }
}

export function connectSocket({ onNotification, onOrderCreated, onOrderStatus } = {}) {
  const token = tokenStore.get()
  if (!token || !env.enableRealtimeNotifications) return null

  if (socket?.connected) return socket

  socket = io(getSocketOrigin(), {
    auth: { token },
    withCredentials: true,
    transports: ['websocket', 'polling'],
  })

  if (onNotification) socket.on('notification:new', onNotification)
  if (onOrderCreated) socket.on('order:created', onOrderCreated)
  if (onOrderStatus) socket.on('order:statusUpdated', onOrderStatus)

  return socket
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}
