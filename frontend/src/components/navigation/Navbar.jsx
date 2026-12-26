import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Bell,
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Package,
  Search,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Store,
  User,
  X,
} from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'sonner'
import { selectCartCount } from '@/features/cart/cartSlice'
import { selectWishlistItems } from '@/features/wishlist/wishlistSlice'
import { markAllRead, selectUnreadCount } from '@/features/notifications/notificationSlice'
import { logoutUser } from '@/features/auth/authSlice'
import { setAiAssistantOpen, setLocation } from '@/store/uiSlice'
import { DELIVERY_LOCATIONS } from '@/constants/marketplace'
import { env } from '@/config/env'
import { Logo } from '@/components/common/CommonComponents'

const NAV_CATEGORIES = [
  { label: 'All Products', to: '/products' },
  { label: 'Electronics', to: '/categories/electronics' },
  { label: 'Fashion', to: '/categories/fashion' },
  { label: 'Home & Kitchen', to: '/categories/home-kitchen' },
  { label: 'Footwear', to: '/categories/footwear' },
  { label: 'Beauty & Care', to: '/categories/beauty-care' },
  { label: 'Watches', to: '/categories/watches' },
  { label: 'Bags & Travel', to: '/categories/bags-travel' },
]

export function Navbar() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user, role, isAuthenticated } = useSelector((state) => state.auth)
  const cartCount = useSelector(selectCartCount)
  const wishlistCount = useSelector(selectWishlistItems).length
  const unreadCount = useSelector(selectUnreadCount)
  const notifications = useSelector((state) => state.notifications.items)
  const location = useSelector((state) => state.ui.location)

  const [query, setQuery] = useState('')
  const [searchCat, setSearchCat] = useState('all')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState(null) // 'location' | 'account' | 'notif'
  const menuRef = useRef(null)

  useEffect(() => {
    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenu(null)
      }
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) params.set('search', query.trim())
    if (searchCat !== 'all') params.set('category', searchCat)
    navigate(`/search?${params.toString()}`)
    setMobileOpen(false)
  }

  const handleLogout = async () => {
    await dispatch(logoutUser())
    setOpenMenu(null)
    toast.success('Signed out successfully')
    navigate('/')
  }

  return (
    <header ref={menuRef} className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur">
      {/* Main Row */}
      <div className="container-page flex h-[var(--header-height)] items-center gap-3 lg:gap-4">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)] lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <Logo />

        {/* Location Selector */}
        <div className="relative hidden xl:block">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'location' ? null : 'location')}
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-left hover:bg-[var(--color-bg-subtle)]"
          >
            <MapPin className="h-4 w-4 text-[var(--color-primary)] shrink-0" />
            <div className="leading-tight">
              <p className="text-[10px] text-[var(--color-text-muted)]">Deliver to</p>
              <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                {location.city} {location.pincode}
              </p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
          </button>
          {openMenu === 'location' && (
            <div className="absolute left-0 top-full mt-2 w-60 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2 shadow-lg">
              <p className="px-2.5 py-1.5 text-xs font-semibold text-[var(--color-text-muted)]">
                Choose delivery location
              </p>
              {DELIVERY_LOCATIONS.map((loc) => (
                <button
                  key={loc.pincode}
                  type="button"
                  onClick={() => {
                    dispatch(setLocation(loc))
                    setOpenMenu(null)
                    toast.success(`Delivery location set to ${loc.city}`)
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs hover:bg-[var(--color-bg-subtle)] ${
                    location.pincode === loc.pincode ? 'bg-[var(--color-primary-soft)] font-semibold text-[var(--color-primary)]' : ''
                  }`}
                >
                  <span>
                    {loc.city}, {loc.state}
                  </span>
                  <span className="text-[var(--color-text-muted)]">{loc.pincode}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Search Bar */}
        <form
          onSubmit={handleSearch}
          className="hidden flex-1 items-center overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg)] transition-colors focus-within:border-[var(--color-primary-500)] focus-within:bg-[var(--color-surface)] focus-within:ring-2 focus-within:ring-indigo-500/15 md:flex"
        >
          <select
            aria-label="Search category"
            value={searchCat}
            onChange={(e) => setSearchCat(e.target.value)}
            className="h-10 border-r border-[var(--color-border)] bg-transparent px-3 text-xs font-medium text-[var(--color-text-secondary)] focus:outline-none"
          >
            <option value="all">All</option>
            <option value="electronics">Electronics</option>
            <option value="fashion">Fashion</option>
            <option value="home-kitchen">Home</option>
            <option value="footwear">Footwear</option>
            <option value="beauty-care">Beauty</option>
          </select>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, brands and categories..."
            className="h-10 flex-1 bg-transparent px-3 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Search"
            className="flex h-10 items-center justify-center bg-[var(--color-primary)] px-4 text-white hover:bg-[var(--color-primary-hover)]"
          >
            <Search className="h-4 w-4" />
          </button>
        </form>

        {/* Actions */}
        <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
          {env.enableAiAssistant && (
            <button
              type="button"
              onClick={() => dispatch(setAiAssistantOpen(true))}
              className="hidden items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 sm:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Ask AI</span>
            </button>
          )}

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              aria-label="Notifications"
              onClick={() => setOpenMenu(openMenu === 'notif' ? null : 'notif')}
              className="relative flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)]"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
              )}
            </button>
            {openMenu === 'notif' && (
              <div className="absolute right-0 top-full mt-2 w-80 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-lg">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-semibold">Notifications</span>
                  <button
                    type="button"
                    onClick={() => dispatch(markAllRead())}
                    className="text-xs font-medium text-[var(--color-primary)] hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="max-h-72 space-y-2 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`rounded-lg p-2.5 text-xs ${n.read ? 'bg-[var(--color-bg)]' : 'bg-indigo-50/70'}`}
                    >
                      <p className="font-semibold text-[var(--color-text-primary)]">{n.title}</p>
                      <p className="mt-0.5 text-[var(--color-text-secondary)]">{n.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)]"
          >
            <Heart className="h-5 w-5" />
            {wishlistCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            aria-label="Shopping cart"
            className="relative flex h-9 items-center gap-1.5 rounded-lg px-2 text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)]"
          >
            <ShoppingCart className="h-5 w-5" />
            <span className="hidden text-xs font-semibold text-[var(--color-text-primary)] sm:inline">
              Cart
            </span>
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-[1.125rem] items-center justify-center rounded-full bg-[var(--color-primary)] px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Account Menu */}
          <div className="relative">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'account' ? null : 'account')}
                className="flex h-9 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 text-xs font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-primary)] text-[11px] font-bold text-white">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
                <span className="hidden max-w-[90px] truncate sm:inline">{user?.name?.split(' ')[0]}</span>
                <ChevronDown className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/login"
                  className="inline-flex h-9 items-center rounded-[var(--radius-sm)] px-3 text-xs font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)]"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="hidden h-9 items-center rounded-[var(--radius-sm)] bg-[var(--color-primary)] px-3 text-xs font-semibold text-white hover:bg-[var(--color-primary-hover)] sm:inline-flex"
                >
                  Register
                </Link>
              </div>
            )}

            {openMenu === 'account' && isAuthenticated && (
              <div className="absolute right-0 top-full mt-2 w-60 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2 shadow-lg">
                <div className="border-b border-[var(--color-border)] px-3 py-2">
                  <p className="truncate text-sm font-semibold">{user?.name}</p>
                  <p className="truncate text-xs text-[var(--color-text-muted)]">{user?.email}</p>
                  <span className="mt-1 inline-block rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-indigo-700">
                    {role}
                  </span>
                </div>
                <div className="py-1 text-sm">
                  <Link
                    to="/account"
                    onClick={() => setOpenMenu(null)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-[var(--color-bg-subtle)]"
                  >
                    <User className="h-4 w-4 text-[var(--color-text-muted)]" /> My Account
                  </Link>
                  <Link
                    to="/orders"
                    onClick={() => setOpenMenu(null)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-[var(--color-bg-subtle)]"
                  >
                    <Package className="h-4 w-4 text-[var(--color-text-muted)]" /> My Orders
                  </Link>
                  {(role === 'seller' || role === 'admin') && (
                    <Link
                      to="/seller/dashboard"
                      onClick={() => setOpenMenu(null)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-indigo-700 hover:bg-indigo-50"
                    >
                      <Store className="h-4 w-4" /> Seller Dashboard
                    </Link>
                  )}
                  {role === 'admin' && (
                    <Link
                      to="/admin/dashboard"
                      onClick={() => setOpenMenu(null)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-emerald-700 hover:bg-emerald-50"
                    >
                      <ShieldCheck className="h-4 w-4" /> Admin Console
                    </Link>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg border-t border-[var(--color-border)] px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Category Sub-bar */}
      <div className="hidden border-t border-[var(--color-border)] bg-[var(--color-bg)] lg:block">
        <div className="container-page flex h-10 items-center justify-between gap-4">
          <nav aria-label="Categories" className="flex items-center gap-5 overflow-x-auto no-scrollbar text-xs font-medium text-[var(--color-text-secondary)]">
            {NAV_CATEGORIES.map((c) => (
              <Link
                key={c.to}
                to={c.to}
                className="whitespace-nowrap transition-colors hover:text-[var(--color-primary)]"
              >
                {c.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-4 text-xs font-medium">
            <Link to="/seller/dashboard" className="flex items-center gap-1 text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]">
              <Store className="h-3.5 w-3.5" /> Seller Hub
            </Link>
            <Link to="/admin/dashboard" className="flex items-center gap-1 text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]">
              <LayoutDashboard className="h-3.5 w-3.5" /> Admin
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Search Row */}
      <div className="border-t border-[var(--color-border)] px-4 py-2 md:hidden">
        <form onSubmit={handleSearch} className="flex items-center overflow-hidden rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg)]">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Bazaara..."
            className="h-9 flex-1 bg-transparent px-3 text-sm focus:outline-none"
          />
          <button type="submit" aria-label="Search" className="flex h-9 w-10 items-center justify-center bg-[var(--color-primary)] text-white">
            <Search className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 flex h-full w-72 flex-col bg-[var(--color-surface)] p-5 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <Logo size="sm" />
              <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-1 overflow-y-auto text-sm">
              <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                Categories
              </p>
              {NAV_CATEGORIES.map((c) => (
                <Link
                  key={c.to}
                  to={c.to}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-2.5 py-2 font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)]"
                >
                  {c.label}
                </Link>
              ))}
              <hr className="my-3 border-[var(--color-border)]" />
              <Link to="/orders" onClick={() => setMobileOpen(false)} className="block rounded-lg px-2.5 py-2 hover:bg-[var(--color-bg-subtle)]">
                My Orders
              </Link>
              <Link to="/account" onClick={() => setMobileOpen(false)} className="block rounded-lg px-2.5 py-2 hover:bg-[var(--color-bg-subtle)]">
                Account Settings
              </Link>
              <Link to="/seller/dashboard" onClick={() => setMobileOpen(false)} className="block rounded-lg px-2.5 py-2 text-indigo-700 hover:bg-indigo-50">
                Seller Dashboard
              </Link>
              <Link to="/admin/dashboard" onClick={() => setMobileOpen(false)} className="block rounded-lg px-2.5 py-2 text-emerald-700 hover:bg-emerald-50">
                Admin Console
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
