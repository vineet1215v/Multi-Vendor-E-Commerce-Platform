import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Trash2 } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { adminService } from './adminService'
import { sellerService } from '@/features/seller/sellerService'
import { orderService } from '@/features/orders/orderService'
import {
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  PRODUCT_STATUS_META,
  SELLER_STATUS_META,
} from '@/constants/marketplace'
import { Badge } from '@/components/ui/DisplayPrimitives'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { DataTable } from '@/components/ui/Feedback'
import { PageMeta } from '@/components/common/CommonComponents'
import { formatCompactNumber, formatCurrency, formatDate } from '@/utils/formatters'

export function AdminUsersPage() {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const load = () => adminService.getUsers().then(setUsers)
  useEffect(() => { load() }, [])

  const filtered = users.filter((u) =>
    !search.trim() ||
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-5">
      <PageMeta title="Manage Users" />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Users ({filtered.length})</h1>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search user name or email..."
          className="h-10 w-64 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-white px-3 text-sm"
        />
      </div>
      <DataTable
        data={filtered}
        columns={[
          { key: 'name', header: 'User', render: (u) => <div><p className="font-semibold">{u.name}</p><p className="text-xs text-[var(--color-text-muted)]">{u.email}</p></div> },
          { key: 'role', header: 'Role', render: (u) => <Badge variant={u.role === 'admin' ? 'dark' : u.role === 'seller' ? 'primary' : 'neutral'} className="capitalize">{u.role}</Badge> },
          { key: 'city', header: 'City', render: (u) => u.city || '—' },
          { key: 'status', header: 'Status', render: (u) => <Badge variant={u.status === 'active' ? 'success' : 'danger'}>{u.status}</Badge> },
          {
            key: 'action',
            header: 'Action',
            render: (u) => (
              <Button
                size="xs"
                variant={u.status === 'active' ? 'secondary' : 'accent'}
                onClick={async () => {
                  await adminService.toggleUserStatus(u._id)
                  toast.success(`Updated status for ${u.name}`)
                  load()
                }}
              >
                {u.status === 'active' ? 'Deactivate' : 'Activate'}
              </Button>
            ),
          },
        ]}
      />
    </div>
  )
}

export function AdminSellersPage() {
  const [sellers, setSellers] = useState([])
  const load = () => adminService.getSellers().then(setSellers)
  useEffect(() => { load() }, [])

  const setStatus = async (id, status) => {
    await adminService.updateSellerStatus(id, status)
    toast.success(`Seller marked as ${status}`)
    load()
  }

  return (
    <div className="space-y-5">
      <PageMeta title="Manage Sellers" />
      <h1 className="text-2xl font-bold">Sellers ({sellers.length})</h1>
      <DataTable
        data={sellers}
        columns={[
          { key: 'storeName', header: 'Store', render: (s) => <div><p className="font-semibold">{s.storeName}</p><p className="text-xs text-[var(--color-text-muted)]">{s.ownerName} • {s.city}</p></div> },
          { key: 'gstin', header: 'GSTIN', render: (s) => <span className="font-mono text-xs">{s.gstin}</span> },
          { key: 'revenue', header: 'Revenue', render: (s) => formatCurrency(s.revenue) },
          { key: 'status', header: 'Status', render: (s) => <Badge variant={SELLER_STATUS_META[s.status]?.variant || 'neutral'}>{SELLER_STATUS_META[s.status]?.label || s.status}</Badge> },
          {
            key: 'actions',
            header: 'Moderation',
            render: (s) => (
              <div className="flex flex-wrap gap-1.5">
                {s.status !== 'approved' && (
                  <Button size="xs" variant="accent" onClick={() => setStatus(s._id, 'approved')}>Approve</Button>
                )}
                {s.status === 'pending' && (
                  <Button size="xs" variant="secondary" onClick={() => setStatus(s._id, 'rejected')}>Reject</Button>
                )}
                {s.status === 'approved' && (
                  <Button size="xs" variant="danger" onClick={() => setStatus(s._id, 'suspended')}>Suspend</Button>
                )}
              </div>
            ),
          },
        ]}
      />
    </div>
  )
}

export function AdminProductsPage() {
  const [products, setProducts] = useState([])
  const [syncing, setSyncing] = useState(false)
  const load = () => sellerService.getProducts().then(setProducts)
  useEffect(() => { load() }, [])

  const handleSync = async () => {
    setSyncing(true)
    try {
      const res = await adminService.syncExternalProducts(60)
      toast.success(res.message || 'External catalog synced')
      load()
    } catch (err) {
      toast.error(err?.message || 'Unable to sync external products')
    } finally {
      setSyncing(false)
    }
  }

  return (
    <div className="space-y-5">
      <PageMeta title="Product Moderation" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Product Moderation ({products.length})</h1>
        <Button size="sm" loading={syncing} onClick={handleSync}>
          Sync External API Catalog
        </Button>
      </div>
      <DataTable
        data={products}
        columns={[
          { key: 'name', header: 'Product', render: (p) => <div><p className="font-semibold max-w-[240px] truncate">{p.name}</p><p className="text-xs text-[var(--color-text-muted)]">{p.sku} • {p.category}</p></div> },
          { key: 'seller', header: 'Seller', render: (p) => p.seller?.name || '—' },
          { key: 'price', header: 'Price', render: (p) => formatCurrency(p.discountedPrice || p.price) },
          { key: 'status', header: 'Status', render: (p) => <Badge variant={PRODUCT_STATUS_META[p.status]?.variant || 'neutral'}>{PRODUCT_STATUS_META[p.status]?.label || p.status}</Badge> },
          {
            key: 'actions',
            header: 'Moderate',
            render: (p) => (
              <div className="flex gap-1.5">
                {p.status !== 'active' && (
                  <Button size="xs" variant="accent" onClick={async () => { await sellerService.updateProduct(p._id, { status: 'active' }); toast.success('Approved'); load() }}>Approve</Button>
                )}
                {p.status !== 'archived' && (
                  <Button size="xs" variant="secondary" onClick={async () => { await sellerService.updateProduct(p._id, { status: 'archived' }); toast.info('Archived'); load() }}>Archive</Button>
                )}
              </div>
            ),
          },
        ]}
      />
    </div>
  )
}

export function AdminOrdersPage() {
  const [orders, setOrders] = useState([])
  useEffect(() => { orderService.getOrders().then(setOrders) }, [])
  return (
    <div className="space-y-5">
      <PageMeta title="Platform Orders" />
      <h1 className="text-2xl font-bold">All Platform Orders</h1>
      <DataTable
        data={orders}
        columns={[
          { key: '_id', header: 'Order ID', render: (o) => <span className="font-semibold">{o._id}</span> },
          { key: 'customer', header: 'Customer', render: (o) => o.customer?.name },
          { key: 'sellerName', header: 'Seller' },
          { key: 'totalAmount', header: 'Total', render: (o) => formatCurrency(o.totalAmount) },
          { key: 'paymentStatus', header: 'Payment', render: (o) => <Badge variant={PAYMENT_STATUS_META[o.paymentStatus]?.variant || 'neutral'}>{PAYMENT_STATUS_META[o.paymentStatus]?.label || o.paymentStatus}</Badge> },
          { key: 'status', header: 'Status', render: (o) => <Badge variant={ORDER_STATUS_META[o.status]?.variant || 'neutral'}>{ORDER_STATUS_META[o.status]?.label || o.status}</Badge> },
        ]}
      />
    </div>
  )
}

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const load = () => adminService.getCategories().then(setCategories)
  useEffect(() => { load() }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    await adminService.saveCategory({ name: name.trim(), description: description.trim() })
    setName('')
    setDescription('')
    toast.success('Category saved')
    load()
  }

  return (
    <div className="space-y-6">
      <PageMeta title="Manage Categories" />
      <h1 className="text-2xl font-bold">Categories ({categories.length})</h1>
      <form onSubmit={handleAdd} className="surface-card flex flex-wrap items-end gap-3 p-4">
        <div className="flex-1 min-w-[180px]">
          <Input label="Category Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Audio Gear" required />
        </div>
        <div className="flex-[2] min-w-[220px]">
          <Input label="Description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Short department description" />
        </div>
        <Button type="submit">Add Category</Button>
      </form>
      <DataTable
        keyField="id"
        data={categories}
        columns={[
          { key: 'name', header: 'Category', render: (c) => <div><p className="font-semibold">{c.name}</p><p className="text-xs text-[var(--color-text-muted)]">/{c.slug}</p></div> },
          { key: 'description', header: 'Description' },
          { key: 'itemCount', header: 'Items' },
          {
            key: 'delete',
            header: 'Action',
            render: (c) => (
              <button
                type="button"
                aria-label="Delete category"
                onClick={async () => { await adminService.deleteCategory(c.id); toast('Category deleted'); load() }}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            ),
          },
        ]}
      />
    </div>
  )
}

export function AdminPaymentsPage() {
  const [payments, setPayments] = useState([])
  const load = () => adminService.getPayments().then(setPayments)
  useEffect(() => { load() }, [])
  return (
    <div className="space-y-5">
      <PageMeta title="Payments" />
      <h1 className="text-2xl font-bold">Payments & Transactions</h1>
      <DataTable
        keyField="id"
        data={payments}
        columns={[
          { key: 'id', header: 'Transaction ID', render: (p) => <span className="font-mono text-xs font-semibold">{p.id}</span> },
          { key: 'orderId', header: 'Order' },
          { key: 'customer', header: 'Customer' },
          { key: 'method', header: 'Method' },
          { key: 'amount', header: 'Amount', render: (p) => formatCurrency(p.amount) },
          { key: 'createdAt', header: 'Date', render: (p) => formatDate(p.createdAt) },
          { key: 'status', header: 'Status', render: (p) => <Badge variant={PAYMENT_STATUS_META[p.status]?.variant || 'neutral'}>{PAYMENT_STATUS_META[p.status]?.label || p.status}</Badge> },
        ]}
      />
    </div>
  )
}

export function AdminAnalyticsPage() {
  const [stats, setStats] = useState(null)
  useEffect(() => { adminService.getDashboardStats().then(setStats) }, [])
  if (!stats) return null

  return (
    <div className="space-y-6">
      <PageMeta title="Platform Analytics" />
      <h1 className="text-2xl font-bold">Platform Analytics</h1>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="surface-card p-5">
          <h2 className="mb-4 text-base font-bold">User & Seller Growth</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.analyticsSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="users" stroke="#3730a3" strokeWidth={2} name="Customers" />
                <Line type="monotone" dataKey="sellers" stroke="#059669" strokeWidth={2} name="Sellers" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="surface-card p-5">
          <h2 className="mb-4 text-base font-bold">Monthly Order Volume</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.analyticsSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(v) => formatCompactNumber(v)} />
                <Tooltip />
                <Bar dataKey="orders" fill="#4338ca" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}

export function AdminSettingsPage({ title = 'Platform Settings' }) {
  return (
    <div className="max-w-xl space-y-5">
      <PageMeta title={title} />
      <h1 className="text-2xl font-bold">{title}</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          toast.success(`${title} saved (mock)`)
        }}
        className="surface-card space-y-4 p-6"
      >
        <Input label="Marketplace Name" defaultValue="Bazaara" />
        <Input label="Default Currency" defaultValue="INR (₹)" disabled />
        <Input label="Commission Rate (%)" type="number" defaultValue="8" />
        <Input label="Free Shipping Threshold (₹)" type="number" defaultValue="999" />
        <Button type="submit">Save Configuration</Button>
      </form>
    </div>
  )
}
