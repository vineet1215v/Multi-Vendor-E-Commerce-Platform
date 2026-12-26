import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  Bell,
  Lock,
  LogOut,
  MapPin,
  MessageSquare,
  Package,
  Trash2,
  User,
} from 'lucide-react'
import { toast } from 'sonner'
import { logoutUser, updateProfileLocal } from '@/features/auth/authSlice'
import { mockDb } from '@/services/mock/mockDb'
import { INDIAN_STATES } from '@/constants/marketplace'
import { Input, Select } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/DisplayPrimitives'
import { PageMeta, RatingStars } from '@/components/common/CommonComponents'

const TABS = [
  { key: 'overview', label: 'Overview', to: '/account', icon: User },
  { key: 'profile', label: 'Profile', to: '/account/profile', icon: User },
  { key: 'addresses', label: 'Addresses', to: '/account/addresses', icon: MapPin },
  { key: 'reviews', label: 'My Reviews', to: '/account/reviews', icon: MessageSquare },
  { key: 'security', label: 'Security', to: '/account/security', icon: Lock },
  { key: 'settings', label: 'Notifications', to: '/account/settings', icon: Bell },
]

export function AccountPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { user, role } = useSelector((state) => state.auth)

  const currentTab =
    TABS.find((t) => location.pathname === t.to)?.key || 'overview'

  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '+91 98765 43210')
  const [addresses, setAddresses] = useState(() => mockDb.getAddresses())
  const [newAddr, setNewAddr] = useState({ fullName: user?.name || '', phone: '', addressLine: '', city: '', state: 'Karnataka', pincode: '', type: 'Home' })
  const [reviews] = useState(() => mockDb.getReviews())
  const [prefs, setPrefs] = useState({ orderUpdates: true, priceDrops: true, newsletters: false })

  const handleProfileSave = (e) => {
    e.preventDefault()
    dispatch(updateProfileLocal({ name, phone }))
    toast.success('Profile updated (mock)')
  }

  const handleAddAddress = (e) => {
    e.preventDefault()
    if (!newAddr.addressLine || !newAddr.city || newAddr.pincode.length !== 6) {
      toast.error('Please enter address, city and valid 6-digit PIN code')
      return
    }
    const next = [{ ...newAddr, id: `addr-${Date.now()}` }, ...addresses]
    setAddresses(next)
    mockDb.saveAddresses(next)
    setNewAddr({ fullName: user?.name || '', phone: '', addressLine: '', city: '', state: 'Karnataka', pincode: '', type: 'Home' })
    toast.success('Address added')
  }

  const handleDeleteAddress = (id) => {
    const next = addresses.filter((a) => a.id !== id)
    setAddresses(next)
    mockDb.saveAddresses(next)
    toast('Address removed')
  }

  return (
    <div className="container-page py-8">
      <PageMeta title="My Account" />
      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="surface-card p-4 space-y-4">
            <div className="flex items-center gap-3 border-b border-[var(--color-border)] pb-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-primary)] text-base font-bold text-white">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{user?.name}</p>
                <p className="truncate text-xs text-[var(--color-text-muted)]">{user?.email}</p>
                <Badge variant="primary" className="mt-1 capitalize">{role}</Badge>
              </div>
            </div>
            <nav className="space-y-1">
              {TABS.map((t) => {
                const Icon = t.icon
                return (
                  <Link
                    key={t.key}
                    to={t.to}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium ${
                      currentTab === t.key
                        ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary)]'
                        : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)]'
                    }`}
                  >
                    <Icon className="h-4 w-4" /> {t.label}
                  </Link>
                )
              })}
              <Link to="/orders" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)]">
                <Package className="h-4 w-4" /> Order History
              </Link>
              <button
                type="button"
                onClick={async () => {
                  await dispatch(logoutUser())
                  navigate('/')
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
            </nav>
          </div>
        </aside>

        <section className="lg:col-span-9">
          <div className="surface-card p-6 space-y-6">
            {currentTab === 'overview' && (
              <>
                <h1 className="text-xl font-bold">Account Overview</h1>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-[var(--color-bg)] p-4">
                    <p className="text-xs text-[var(--color-text-muted)]">Saved Addresses</p>
                    <p className="mt-1 text-2xl font-bold">{addresses.length}</p>
                  </div>
                  <div className="rounded-xl bg-[var(--color-bg)] p-4">
                    <p className="text-xs text-[var(--color-text-muted)]">Reviews Written</p>
                    <p className="mt-1 text-2xl font-bold">{reviews.length}</p>
                  </div>
                  <div className="rounded-xl bg-[var(--color-bg)] p-4">
                    <p className="text-xs text-[var(--color-text-muted)]">Account Status</p>
                    <Badge variant="success" className="mt-2">Active</Badge>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link to="/orders" className="inline-flex h-10 items-center rounded-lg bg-[var(--color-primary)] px-4 text-sm font-semibold text-white">
                    View Orders
                  </Link>
                  <Link to="/wishlist" className="inline-flex h-10 items-center rounded-lg border border-[var(--color-border-strong)] px-4 text-sm font-semibold">
                    Open Wishlist
                  </Link>
                </div>
              </>
            )}

            {currentTab === 'profile' && (
              <form onSubmit={handleProfileSave} className="max-w-lg space-y-4">
                <h2 className="text-xl font-bold">Personal Details</h2>
                <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
                <Input label="Email Address" value={user?.email || ''} disabled helperText="Email cannot be changed directly." />
                <Input label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
                <Button type="submit">Save Changes</Button>
              </form>
            )}

            {currentTab === 'addresses' && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold">Saved Addresses</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {addresses.map((addr) => (
                    <div key={addr.id} className="rounded-xl border border-[var(--color-border)] p-4 text-sm space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">{addr.fullName}</span>
                        <div className="flex items-center gap-2">
                          <Badge variant="neutral">{addr.type}</Badge>
                          <button type="button" onClick={() => handleDeleteAddress(addr.id)} className="text-red-500 hover:text-red-700" aria-label="Delete address">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-[var(--color-text-secondary)]">{addr.addressLine}</p>
                      <p className="text-[var(--color-text-secondary)]">{addr.city}, {addr.state} — {addr.pincode}</p>
                    </div>
                  ))}
                </div>
                <form onSubmit={handleAddAddress} className="grid gap-3 border-t border-[var(--color-border)] pt-5 sm:grid-cols-2">
                  <h3 className="sm:col-span-2 text-sm font-bold">Add New Address</h3>
                  <Input placeholder="Full Name" value={newAddr.fullName} onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })} />
                  <Input placeholder="Phone" value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} />
                  <div className="sm:col-span-2">
                    <Input placeholder="Street Address" value={newAddr.addressLine} onChange={(e) => setNewAddr({ ...newAddr, addressLine: e.target.value })} />
                  </div>
                  <Input placeholder="City" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} />
                  <Select value={newAddr.state} onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })} options={INDIAN_STATES.map((s) => ({ value: s, label: s }))} />
                  <Input placeholder="6-digit PIN" maxLength={6} value={newAddr.pincode} onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value.replace(/\D/g, '') })} />
                  <Select value={newAddr.type} onChange={(e) => setNewAddr({ ...newAddr, type: e.target.value })} options={[{ value: 'Home', label: 'Home' }, { value: 'Work', label: 'Work' }]} />
                  <div className="sm:col-span-2">
                    <Button type="submit">Save Address</Button>
                  </div>
                </form>
              </div>
            )}

            {currentTab === 'reviews' && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold">Your Reviews</h2>
                {reviews.slice(0, 4).map((r) => (
                  <div key={r.id} className="rounded-xl border border-[var(--color-border)] p-4 space-y-1.5">
                    <RatingStars rating={r.rating} />
                    <p className="text-sm font-semibold">{r.title}</p>
                    <p className="text-xs text-[var(--color-text-secondary)]">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}

            {currentTab === 'security' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  toast.success('Password change UI validated (requires live backend endpoint)')
                }}
                className="max-w-md space-y-4"
              >
                <h2 className="text-xl font-bold">Password & Security</h2>
                <Input label="Current Password" type="password" required />
                <Input label="New Password" type="password" required />
                <Input label="Confirm New Password" type="password" required />
                <Button type="submit">Update Password</Button>
              </form>
            )}

            {currentTab === 'settings' && (
              <div className="max-w-md space-y-4">
                <h2 className="text-xl font-bold">Notification Preferences</h2>
                {[
                  { key: 'orderUpdates', label: 'Order status & shipping alerts' },
                  { key: 'priceDrops', label: 'Wishlist price drop alerts' },
                  { key: 'newsletters', label: 'Promotional newsletters' },
                ].map((item) => (
                  <label key={item.key} className="flex items-center justify-between rounded-xl border border-[var(--color-border)] p-4 text-sm">
                    <span>{item.label}</span>
                    <input
                      type="checkbox"
                      checked={prefs[item.key]}
                      onChange={(e) => {
                        setPrefs({ ...prefs, [item.key]: e.target.checked })
                        toast.success('Preference saved (mock)')
                      }}
                      className="h-4 w-4"
                    />
                  </label>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
