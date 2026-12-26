import { Navigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Skeleton } from '@/components/ui/DisplayPrimitives'

export function ProtectedRoute({ children }) {
  const { isAuthenticated, initialized } = useSelector((state) => state.auth)
  const location = useLocation()

  if (!initialized) {
    return (
      <div className="container-page py-16 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}

export function RoleBasedRoute({ allowedRoles = [], children }) {
  const { isAuthenticated, role, initialized } = useSelector((state) => state.auth)
  const location = useLocation()

  if (!initialized) {
    return (
      <div className="container-page py-16 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />
  }

  return children
}
