import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  ClipboardList,
  IndianRupee,
  Package,
  PlusCircle,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { sellerService } from './sellerService'
import { orderService } from '@/features/orders/orderService'
import { ORDER_STATUS_META } from '@/constants/marketplace'
import { Badge, Skeleton } from '@/components/ui/DisplayPrimitives'
import { PageMeta, StatCard } from '@/components/common/CommonComponents'
import { formatCompactNumber, formatCurrency } from '@/utils/formatters'

export function SellerDashboardPage() {
  const [metrics, setMetrics] = useState(null)
  const [series, setSeries] = useState([])
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])

  useEffect(() => {
    Promise.all([
      sellerService.getDashboardMetrics(),
      sellerService.getRevenueSeries('7d'),
      orderService.getOrders(),
      sellerService.getProducts(),
    ]).then(([m, s, o, p]) => {
      setMetrics(m)
      setSeries(s)
      setOrders(o.slice(0, 5))
      setProducts(p)
    })
  }, [])

  if (!metrics) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-56" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}
        </div>
      </div>
    )
  }

  const lowStock = products.filter((p) => p.stock <= 10).slice(0, 4)

  return (
    <div className="space-y-6">
      <PageMeta title="Seller Dashboard" />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Seller Overview</h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Track revenue, fulfillment status, and inventory health in real time (mock data).
          </p>
        </div>
        <Link
          to="/seller/products/new"
          className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)]"
        >
          <PlusCircle className="h-4 w-4" /> Add New Product
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Total Revenue" value={formatCurrency(metrics.totalRevenue)} trend="+18.4%" subtitle="vs last month" icon={IndianRupee} tone="accent" />
        <StatCard title="Total Orders" value={metrics.totalOrders.toLocaleString('en-IN')} trend="+12.1%" subtitle="this quarter" icon={ClipboardList} tone="primary" />
        <StatCard title="Active Products" value={metrics.totalProducts} subtitle="across catalog" icon={Package} tone="info" />
        <StatCard title="Pending Orders" value={metrics.pendingOrders} subtitle="awaiting dispatch" icon={Boxes} tone="warning" />
        <StatCard title="Completed Orders" value={metrics.completedOrders.toLocaleString('en-IN')} subtitle="delivered" icon={CheckCircle2} tone="accent" />
        <StatCard title="Low Stock Alerts" value={metrics.lowStockProducts} subtitle={`${metrics.outOfStockProducts} out of stock`} icon={AlertTriangle} tone="danger" />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="surface-card p-5 lg:col-span-7">
          <h2 className="mb-4 text-base font-bold">Revenue Trend (Last 7 Days)</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(v) => `₹${formatCompactNumber(v)}`} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Area type="monotone" dataKey="revenue" stroke="#3730a3" fill="#c7d2fe" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-card p-5 lg:col-span-5">
          <h2 className="mb-4 text-base font-bold">Daily Orders Volume</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="orders" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Orders & Low Stock */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="surface-card p-5 lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Recent Orders</h2>
            <Link to="/seller/orders" className="text-xs font-semibold text-[var(--color-primary)] hover:underline">
              View all
            </Link>
          </div>
          <div className="divide-y divide-[var(--color-border)] text-sm">
            {orders.map((o) => (
              <div key={o._id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-semibold text-[var(--color-text-primary)]">{o._id}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    {o.customer?.name} • {o.items.length} item(s)
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold">{formatCurrency(o.totalAmount)}</p>
                  <Badge variant={ORDER_STATUS_META[o.status]?.variant || 'neutral'}>
                    {ORDER_STATUS_META[o.status]?.label || o.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card p-5 lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Inventory Alerts</h2>
            <Link to="/seller/inventory" className="text-xs font-semibold text-[var(--color-primary)] hover:underline">
              Manage stock
            </Link>
          </div>
          <div className="space-y-2.5">
            {lowStock.map((p) => (
              <div key={p._id} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] p-3 text-xs">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{p.name}</p>
                  <p className="text-[var(--color-text-muted)]">SKU: {p.sku}</p>
                </div>
                <Badge variant={p.stock === 0 ? 'danger' : 'warning'}>
                  {p.stock === 0 ? 'Out of stock' : `${p.stock} left`}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
