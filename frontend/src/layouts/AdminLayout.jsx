import {
  BarChart3,
  ClipboardList,
  CreditCard,
  FileBarChart2,
  FolderTree,
  LayoutDashboard,
  PackageCheck,
  Settings,
  Store,
  Users,
} from 'lucide-react'
import { DashboardShell } from './DashboardShell'

const ADMIN_NAV = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Users', to: '/admin/users', icon: Users },
  { label: 'Sellers', to: '/admin/sellers', icon: Store },
  { label: 'Products', to: '/admin/products', icon: PackageCheck },
  { label: 'Orders', to: '/admin/orders', icon: ClipboardList },
  { label: 'Categories', to: '/admin/categories', icon: FolderTree },
  { label: 'Payments', to: '/admin/payments', icon: CreditCard },
  { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
  { label: 'Reports', to: '/admin/reports', icon: FileBarChart2 },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
]

export function AdminLayout() {
  return (
    <DashboardShell
      portalLabel="Admin"
      accentClass="bg-emerald-600"
      navItems={ADMIN_NAV}
      userSubtitle="Platform Administrator"
    />
  )
}
