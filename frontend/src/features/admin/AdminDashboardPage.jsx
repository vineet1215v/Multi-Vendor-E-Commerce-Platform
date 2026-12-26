import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Clock,
  IndianRupee,
  Package,
  ShoppingCart,
  Store,
  Users,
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
import { adminService } from './adminService'
import { Badge, Skeleton } from '@/components/ui/DisplayPrimitives'
import { PageMeta, StatCard } from '@/components/common/CommonComponents'
import { formatCompactNumber, formatCurrency } from '@/utils/formatters'

export function AdminDashboardPage() {
  const [stats, setStats] = useState(null)
  const [pendingSellers, setPendingSellers] = useState([])

  useEffect(() => {
    Promise.all([adminService.getDashboardStats(), adminService.getSellers()]).then(
      ([s, sellers]) => {
        setStats(s)
        setPendingSellers(sellers.filter((x) => x.status === 'pending'))
      }
    )
  }, [])

  if (!stats) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-56" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageMeta title="Admin Dashboard" />
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Platform Overview</h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Monitor customers, verified sellers, GMV, and moderation queues (mock analytics).
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Platform Revenue (GMV)" value={`₹${formatCompactNumber(stats.totalRevenue)}`} trend="+24.2%" subtitle="YoY growth" icon={IndianRupee} tone="accent" />
        <StatCard title="Total Users" value={stats.totalUsers.toLocaleString('en-IN')} trend="+14.8%" subtitle={`${stats.totalCustomers.toLocaleString('en-IN')} customers`} icon={Users} tone="primary" />
        <StatCard title="Active Sellers" value={stats.totalSellers} subtitle="verified storefronts" icon={Store} tone="info" />
        <StatCard title="Total Products" value={stats.totalProducts.toLocaleString('en-IN')} subtitle="live & draft" icon={Package} tone="primary" />
        <StatCard title="Total Orders" value={stats.totalOrders.toLocaleString('en-IN')} trend="+19.3%" subtitle="cumulative" icon={ShoppingCart} tone="accent" />
        <StatCard title="Pending Seller Approvals" value={stats.pendingApprovals} subtitle="requires review" icon={Clock} tone="warning" />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="surface-card p-5 lg:col-span-7">
          <h2 className="mb-4 text-base font-bold">Monthly Platform GMV</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.analyticsSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(v) => `₹${formatCompactNumber(v)}`} />
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Area type="monotone" dataKey="revenue" stroke="#059669" fill="#a7f3d0" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-card p-5 lg:col-span-5">
          <h2 className="mb-4 text-base font-bold">Category Performance</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.categoryRevenue} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tickFormatter={(v) => `₹${formatCompactNumber(v)}`} />
                <YAxis dataKey="category" type="category" width={100} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Bar dataKey="revenue" fill="#3730a3" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="surface-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">Pending Seller Applications</h2>
          <Link to="/admin/sellers" className="text-xs font-semibold text-[var(--color-primary)] hover:underline">
            Review all sellers
          </Link>
        </div>
        {pendingSellers.length === 0 ? (
          <p className="text-sm text-[var(--color-text-muted)]">All seller applications have been reviewed.</p>
        ) : (
          <div className="space-y-2.5">
            {pendingSellers.map((s) => (
              <div key={s._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] p-3.5 text-sm">
                <div>
                  <p className="font-semibold">{s.storeName}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">{s.ownerName} • {s.city}, {s.state} • GSTIN: {s.gstin}</p>
                </div>
                <Badge variant="warning">Pending Review</Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
