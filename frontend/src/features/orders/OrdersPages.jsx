import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { ArrowLeft, CheckCircle2, Package, Truck } from 'lucide-react'
import { orderService } from './orderService'
import { ORDER_STATUS_META, PAYMENT_STATUS_META } from '@/constants/marketplace'
import { Badge, Skeleton } from '@/components/ui/DisplayPrimitives'
import { EmptyState } from '@/components/ui/Feedback'
import { PageMeta, SmartImage } from '@/components/common/CommonComponents'
import { formatCurrency, formatDate } from '@/utils/formatters'

const TIMELINE = ['pending', 'confirmed', 'packed', 'shipped', 'delivered']

export function OrdersPage() {
  const user = useSelector((state) => state.auth.user)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    orderService.getOrders(user).then((data) => {
      setOrders(data)
      setLoading(false)
    })
  }, [user])

  return (
    <div className="container-page py-8 space-y-6">
      <PageMeta title="My Orders" />
      <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">My Orders</h1>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders yet"
          description="Once you place an order, you can track shipping status and invoices here."
          actionLabel="Start Shopping"
          onAction={() => window.location.assign('/products')}
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="surface-card overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-bg)] px-5 py-3 text-xs">
                <div className="flex flex-wrap gap-5">
                  <div>
                    <span className="text-[var(--color-text-muted)]">Order ID</span>
                    <p className="font-semibold text-[var(--color-text-primary)]">{order._id}</p>
                  </div>
                  <div>
                    <span className="text-[var(--color-text-muted)]">Placed on</span>
                    <p className="font-semibold">{formatDate(order.createdAt)}</p>
                  </div>
                  <div>
                    <span className="text-[var(--color-text-muted)]">Total</span>
                    <p className="font-semibold">{formatCurrency(order.totalAmount)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={ORDER_STATUS_META[order.status]?.variant || 'neutral'}>
                    {ORDER_STATUS_META[order.status]?.label || order.status}
                  </Badge>
                  <Link
                    to={`/orders/${order._id}`}
                    className="font-semibold text-[var(--color-primary)] hover:underline"
                  >
                    Track Order
                  </Link>
                </div>
              </div>
              <div className="divide-y divide-[var(--color-border)] px-5">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3.5 py-3.5">
                    <SmartImage src={item.image} alt={item.productName} className="h-14 w-14 rounded-lg object-cover bg-slate-100" />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-sm font-semibold">{item.productName}</p>
                      <p className="text-xs text-[var(--color-text-muted)]">
                        Qty: {item.quantity} {item.variant ? `• ${item.variant}` : ''}
                      </p>
                    </div>
                    <p className="text-sm font-bold">{formatCurrency(item.priceAtPurchase * item.quantity)}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function OrderDetailPage() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    orderService
      .getOrderById(id)
      .then(setOrder)
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="container-page py-8"><Skeleton className="h-64 w-full" /></div>
  if (!order) {
    return (
      <div className="container-page py-16 text-center">
        <h1 className="text-xl font-bold">Order not found</h1>
        <Link to="/orders" className="mt-4 inline-block text-sm font-semibold text-[var(--color-primary)]">
          Back to Orders
        </Link>
      </div>
    )
  }

  const currentIdx = TIMELINE.indexOf(order.status)

  return (
    <div className="container-page py-8 space-y-6">
      <PageMeta title={`Order ${order._id}`} />
      <Link to="/orders" className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]">
        <ArrowLeft className="h-4 w-4" /> Back to Orders
      </Link>

      <div className="surface-card p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold">Order {order._id}</h1>
            <p className="text-xs text-[var(--color-text-muted)]">
              Placed {formatDate(order.createdAt)} • Seller: {order.sellerName}
            </p>
          </div>
          <div className="flex gap-2">
            <Badge variant={ORDER_STATUS_META[order.status]?.variant || 'neutral'}>
              {ORDER_STATUS_META[order.status]?.label || order.status}
            </Badge>
            <Badge variant={PAYMENT_STATUS_META[order.paymentStatus]?.variant || 'neutral'}>
              Payment: {PAYMENT_STATUS_META[order.paymentStatus]?.label || order.paymentStatus}
            </Badge>
          </div>
        </div>

        {/* Tracking Timeline */}
        {order.status !== 'cancelled' && (
          <div className="rounded-xl bg-[var(--color-bg)] p-5">
            <p className="mb-4 flex items-center gap-2 text-xs font-semibold text-[var(--color-text-secondary)]">
              <Truck className="h-4 w-4 text-[var(--color-primary)]" />
              Tracking ID: {order.trackingNumber || 'Pending assignment'} • Est. Delivery: {formatDate(order.estimatedDelivery)}
            </p>
            <div className="grid grid-cols-5 gap-2">
              {TIMELINE.map((stage, idx) => {
                const completed = idx <= currentIdx
                return (
                  <div key={stage} className="text-center space-y-1.5">
                    <div
                      className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full ${
                        completed ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                    <p className={`text-[11px] font-semibold capitalize ${completed ? 'text-emerald-700' : 'text-[var(--color-text-muted)]'}`}>
                      {stage}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h2 className="mb-2 text-sm font-bold">Delivery Address</h2>
            <div className="rounded-xl border border-[var(--color-border)] p-4 text-sm text-[var(--color-text-secondary)] space-y-1">
              <p className="font-semibold text-[var(--color-text-primary)]">{order.shippingAddress?.fullName}</p>
              <p>{order.shippingAddress?.addressLine}</p>
              <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} — {order.shippingAddress?.pincode}</p>
              <p>Phone: {order.shippingAddress?.phone}</p>
            </div>
          </div>
          <div>
            <h2 className="mb-2 text-sm font-bold">Payment Summary</h2>
            <div className="rounded-xl border border-[var(--color-border)] p-4 text-sm space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[var(--color-text-muted)]">Method</span>
                <span className="font-medium">{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--color-text-muted)]">Discount</span>
                <span>{formatCurrency(order.discount || 0)}</span>
              </div>
              <div className="flex justify-between font-bold pt-1 border-t border-[var(--color-border)]">
                <span>Total Amount</span>
                <span>{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
