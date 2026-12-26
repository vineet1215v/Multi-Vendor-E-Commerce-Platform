import { useEffect, useState } from 'react'
import { toast } from 'sonner'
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
import { sellerService } from './sellerService'
import { orderService } from '@/features/orders/orderService'
import { ORDER_STATUS_META, PAYMENT_STATUS_META } from '@/constants/marketplace'
import { Badge } from '@/components/ui/DisplayPrimitives'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { DataTable } from '@/components/ui/Feedback'
import { PageMeta, RatingStars } from '@/components/common/CommonComponents'
import { formatCompactNumber, formatCurrency, formatDate } from '@/utils/formatters'

export function SellerInventoryPage() {
  const [products, setProducts] = useState([])
  const [logs, setLogs] = useState([])
  const [filter, setFilter] = useState('all')
  const [editing, setEditing] = useState({})

  const load = async () => {
    const [p, l] = await Promise.all([sellerService.getProducts(), sellerService.getInventoryLogs()])
    setProducts(p)
    setLogs(l)
  }

  useEffect(() => {
    let active = true
    Promise.all([sellerService.getProducts(), sellerService.getInventoryLogs()]).then(([p, l]) => {
      if (!active) return
      setProducts(p)
      setLogs(l)
    })
    return () => {
      active = false
    }
  }, [])

  const filtered = products.filter((p) => {
    if (filter === 'low') return p.stock > 0 && p.stock <= 10
    if (filter === 'out') return p.stock === 0
    return true
  })

  const saveStock = async (p) => {
    const val = editing[p._id]
    if (val === undefined || val === '') return
    await sellerService.adjustStock(p._id, Number(val), 'Seller manual restock/adjustment')
    toast.success(`Updated stock for ${p.sku}`)
    setEditing((prev) => ({ ...prev, [p._id]: '' }))
    load()
  }

  return (
    <div className="space-y-6">
      <PageMeta title="Inventory Management" />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Inventory</h1>
        <div className="flex gap-2">
          {[['all', 'All'], ['low', 'Low Stock'], ['out', 'Out of Stock']].map(([k, label]) => (
            <Button key={k} size="sm" variant={filter === k ? 'primary' : 'secondary'} onClick={() => setFilter(k)}>
              {label}
            </Button>
          ))}
        </div>
      </div>

      <DataTable
        data={filtered}
        columns={[
          { key: 'name', header: 'Product', render: (p) => <div><p className="font-semibold">{p.name}</p><p className="text-xs text-[var(--color-text-muted)]">SKU: {p.sku}</p></div> },
          { key: 'stock', header: 'Current Stock', render: (p) => <Badge variant={p.stock === 0 ? 'danger' : p.stock <= 10 ? 'warning' : 'success'}>{p.stock === 0 ? 'Out of Stock' : `${p.stock} units`}</Badge> },
          {
            key: 'adjust',
            header: 'Adjust Quantity',
            render: (p) => (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  placeholder={String(p.stock)}
                  value={editing[p._id] ?? ''}
                  onChange={(e) => setEditing((prev) => ({ ...prev, [p._id]: e.target.value }))}
                  className="h-8 w-20 rounded-md border border-[var(--color-border-strong)] px-2 text-xs"
                />
                <Button size="xs" onClick={() => saveStock(p)}>Update</Button>
              </div>
            ),
          },
        ]}
      />

      <div className="surface-card p-5 space-y-3">
        <h2 className="text-base font-bold">Inventory Change History</h2>
        <div className="divide-y divide-[var(--color-border)] text-sm">
          {logs.map((l) => (
            <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <div>
                <p className="font-medium">{l.productName} <span className="text-xs text-[var(--color-text-muted)]">({l.sku})</span></p>
                <p className="text-xs text-[var(--color-text-muted)]">{l.reason}</p>
              </div>
              <div className="text-right">
                <Badge variant={l.change.startsWith('+') ? 'success' : 'warning'}>{l.change}</Badge>
                <p className="text-[11px] text-[var(--color-text-muted)] mt-0.5">{formatDate(l.date)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function SellerOrdersPage() {
  const [orders, setOrders] = useState([])
  const load = () => orderService.getOrders().then(setOrders)
  useEffect(() => {
    load()
  }, [])

  const updateStatus = async (id, status) => {
    await orderService.updateOrderStatus(id, status)
    toast.success(`Order ${id} updated to ${status}`)
    load()
  }

  return (
    <div className="space-y-5">
      <PageMeta title="Seller Orders" />
      <h1 className="text-2xl font-bold">Seller Orders</h1>
      <DataTable
        data={orders}
        columns={[
          { key: '_id', header: 'Order ID', render: (o) => <span className="font-semibold">{o._id}</span> },
          { key: 'customer', header: 'Customer', render: (o) => <div><p className="font-medium">{o.customer?.name}</p><p className="text-xs text-[var(--color-text-muted)]">{o.shippingAddress?.city}</p></div> },
          { key: 'totalAmount', header: 'Amount', render: (o) => <span className="font-semibold">{formatCurrency(o.totalAmount)}</span> },
          { key: 'payment', header: 'Payment', render: (o) => <Badge variant={PAYMENT_STATUS_META[o.paymentStatus]?.variant || 'neutral'}>{PAYMENT_STATUS_META[o.paymentStatus]?.label || o.paymentStatus}</Badge> },
          {
            key: 'status',
            header: 'Fulfillment',
            render: (o) => (
              <select
                value={o.status}
                onChange={(e) => updateStatus(o._id, e.target.value)}
                className="h-8 rounded-md border border-[var(--color-border-strong)] bg-white px-2 text-xs font-medium"
              >
                {Object.entries(ORDER_STATUS_META).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            ),
          },
        ]}
      />
    </div>
  )
}

export function SellerAnalyticsPage() {
  const [range, setRange] = useState('30d')
  const [series, setSeries] = useState([])

  useEffect(() => {
    sellerService.getRevenueSeries(range).then(setSeries)
  }, [range])

  return (
    <div className="space-y-6">
      <PageMeta title="Seller Analytics" />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <div className="flex gap-2">
          {['7d', '30d', '90d'].map((r) => (
            <Button key={r} size="sm" variant={range === r ? 'primary' : 'secondary'} onClick={() => setRange(r)}>
              Last {r}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="surface-card p-5">
          <h2 className="mb-4 text-base font-bold">Revenue Performance</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" />
                <YAxis tickFormatter={(v) => `₹${formatCompactNumber(v)}`} />
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Line type="monotone" dataKey="revenue" stroke="#3730a3" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-card p-5">
          <h2 className="mb-4 text-base font-bold">Orders Breakdown</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="orders" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}

export function SellerReviewsPage() {
  const [reviews, setReviews] = useState([])
  useEffect(() => {
    sellerService.getReviews().then(setReviews)
  }, [])
  return (
    <div className="space-y-4">
      <PageMeta title="Seller Reviews" />
      <h1 className="text-2xl font-bold">Customer Reviews</h1>
      {reviews.map((r) => (
        <div key={r.id} className="surface-card p-5 space-y-1.5">
          <div className="flex items-center justify-between">
            <RatingStars rating={r.rating} />
            <span className="text-xs text-[var(--color-text-muted)]">{formatDate(r.createdAt)}</span>
          </div>
          <p className="text-sm font-semibold">{r.title}</p>
          <p className="text-sm text-[var(--color-text-secondary)]">{r.comment}</p>
          <p className="text-xs text-[var(--color-text-muted)]">By {r.userName}</p>
        </div>
      ))}
    </div>
  )
}

export function SellerProfileSettingsPage({ mode = 'profile' }) {
  return (
    <div className="max-w-xl space-y-5">
      <PageMeta title={mode === 'profile' ? 'Store Profile' : 'Seller Settings'} />
      <h1 className="text-2xl font-bold">{mode === 'profile' ? 'Store Profile' : 'Seller Settings'}</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          toast.success('Seller configuration saved (mock)')
        }}
        className="surface-card space-y-4 p-6"
      >
        <Input label="Store Name" defaultValue="CraftNest Studio" />
        <Input label="GSTIN" defaultValue="29AABCC1234F1Z5" />
        <Input label="Support Email" defaultValue="seller@craftnest.in" />
        <Input label="Pickup City" defaultValue="Bengaluru, Karnataka" />
        <Button type="submit">Save Changes</Button>
      </form>
    </div>
  )
}
