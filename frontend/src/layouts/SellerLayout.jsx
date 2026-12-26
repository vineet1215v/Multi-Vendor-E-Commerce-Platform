import {
  BarChart3,
  Boxes,
  ClipboardList,
  LayoutDashboard,
  MessageSquareText,
  Package,
  PlusCircle,
  Settings,
  Store,
} from 'lucide-react'
import { DashboardShell } from './DashboardShell'

const SELLER_NAV = [
  { label: 'Overview', to: '/seller/dashboard', icon: LayoutDashboard },
  { label: 'Products', to: '/seller/products', icon: Package, end: true },
  { label: 'Add Product', to: '/seller/products/new', icon: PlusCircle },
  { label: 'Inventory', to: '/seller/inventory', icon: Boxes },
  { label: 'Orders', to: '/seller/orders', icon: ClipboardList },
  { label: 'Analytics', to: '/seller/analytics', icon: BarChart3 },
  { label: 'Reviews', to: '/seller/reviews', icon: MessageSquareText },
  { label: 'Store Profile', to: '/seller/profile', icon: Store },
  { label: 'Settings', to: '/seller/settings', icon: Settings },
]

export function SellerLayout() {
  return (
    <DashboardShell
      portalLabel="Seller"
      accentClass="bg-indigo-600"
      navItems={SELLER_NAV}
      userSubtitle="Verified Seller"
    />
  )
}
