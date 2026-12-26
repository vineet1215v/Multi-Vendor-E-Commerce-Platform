import { useEffect } from 'react'
import { RouterProvider } from 'react-router-dom'
import { Provider, useDispatch, useSelector } from 'react-redux'
import { Toaster, toast } from 'sonner'
import { store } from '@/store/store'
import { router } from './router'
import { restoreAuthSession } from '@/features/auth/authSlice'
import { pushNotification } from '@/features/notifications/notificationSlice'
import { connectSocket, disconnectSocket } from '@/services/socket/socketClient'
import { ErrorBoundary } from '@/components/common/CommonComponents'

function AppBootstrap() {
  const dispatch = useDispatch()
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated)

  useEffect(() => {
    dispatch(restoreAuthSession())
  }, [dispatch])

  useEffect(() => {
    if (!isAuthenticated) {
      disconnectSocket()
      return
    }

    const socket = connectSocket({
      onNotification: (notif) => {
        dispatch(
          pushNotification({
            id: notif._id,
            title: notif.title,
            message: notif.message,
            type: notif.type,
            read: notif.read,
            createdAt: notif.createdAt,
          })
        )
        toast.info(notif.title, { description: notif.message })
      },
      onOrderCreated: (evt) => {
        toast.success('New order event received', {
          description: `Order #${String(evt.orderId).slice(-6).toUpperCase()}`,
        })
      },
      onOrderStatus: (evt) => {
        toast.info(`Order status updated: ${evt.status}`, {
          description: `Order #${String(evt.orderId).slice(-6).toUpperCase()}`,
        })
      },
    })

    return () => {
      if (socket) disconnectSocket()
    }
  }, [isAuthenticated, dispatch])

  return <RouterProvider router={router} />
}

export function App() {
  return (
    <Provider store={store}>
      <ErrorBoundary>
        <AppBootstrap />
        <Toaster position="bottom-right" richColors closeButton />
      </ErrorBoundary>
    </Provider>
  )
}

export default App
