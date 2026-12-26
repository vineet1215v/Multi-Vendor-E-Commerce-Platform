import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  MapPin,
  PackageCheck,
  ShieldAlert,
  Smartphone,
  Truck,
  Wallet,
} from 'lucide-react'
import { toast } from 'sonner'
import { clearCart, selectCartItems, selectCartTotals } from '@/features/cart/cartSlice'
import { orderService } from '@/features/orders/orderService'
import { mockDb } from '@/services/mock/mockDb'
import { INDIAN_STATES, PAYMENT_STATUS_META } from '@/constants/marketplace'
import { Input, Select } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/DisplayPrimitives'
import { PageMeta, SmartImage } from '@/components/common/CommonComponents'
import { formatCurrency } from '@/utils/formatters'

const STEPS = [
  { id: 1, label: 'Address', icon: MapPin },
  { id: 2, label: 'Shipping', icon: Truck },
  { id: 3, label: 'Summary', icon: PackageCheck },
  { id: 4, label: 'Payment', icon: CreditCard },
  { id: 5, label: 'Confirm', icon: CheckCircle2 },
]

const SHIPPING_OPTIONS = [
  { id: 'standard', label: 'Standard Delivery (3–5 days)', fee: 0, note: 'FREE over ₹999' },
  { id: 'express', label: 'Express Delivery (1–2 days)', fee: 149, note: 'Priority courier' },
]

const PAYMENT_OPTIONS = [
  { id: 'UPI', label: 'UPI (GPay / PhonePe / Paytm)', icon: Smartphone, note: 'Instant mock gateway state' },
  { id: 'Credit Card', label: 'Credit Card', icon: CreditCard, note: 'Razorpay / Stripe ready slot' },
  { id: 'Debit Card', label: 'Debit Card', icon: CreditCard, note: 'Visa, Mastercard, RuPay' },
  { id: 'Cash on Delivery', label: 'Cash on Delivery', icon: Wallet, note: 'Pay when delivered' },
  { id: 'Online Gateway', label: 'Netbanking / Online Gateway', icon: ShieldAlert, note: 'Future gateway integration' },
]

export function CheckoutPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const user = useSelector((state) => state.auth.user)
  const items = useSelector(selectCartItems)
  const totals = useSelector(selectCartTotals)

  const [step, setStep] = useState(1)
  const [savedAddresses, setSavedAddresses] = useState(() => mockDb.getAddresses())
  const [selectedAddressId, setSelectedAddressId] = useState(() => savedAddresses[0]?.id || 'new')
  const [addressForm, setAddressForm] = useState({
    fullName: user?.name || '',
    phone: '',
    addressLine: '',
    city: '',
    state: 'Karnataka',
    pincode: '',
    type: 'Home',
  })
  const [shippingId, setShippingId] = useState('standard')
  const [paymentMethod, setPaymentMethod] = useState('UPI')
  const [upiId, setUpiId] = useState('')
  const [paymentState, setPaymentState] = useState('pending') // pending | processing | mock_confirmed | failed | cancelled
  const [submitting, setSubmitting] = useState(false)

  const selectedShipping = SHIPPING_OPTIONS.find((s) => s.id === shippingId) || SHIPPING_OPTIONS[0]
  const finalTotal = totals.subtotal + (selectedShipping.fee || totals.shipping)

  const getActiveAddress = () => {
    if (selectedAddressId !== 'new') {
      return savedAddresses.find((a) => a.id === selectedAddressId)
    }
    return addressForm
  }

  const validateAddress = () => {
    const addr = getActiveAddress()
    if (!addr?.fullName || !addr?.phone || !addr?.addressLine || !addr?.city || !/^\d{6}$/.test(addr?.pincode || '')) {
      toast.error('Please complete all required address fields with a valid 6-digit PIN code.')
      return false
    }
    if (selectedAddressId === 'new') {
      const created = { ...addr, id: `addr-${Date.now()}`, isDefault: savedAddresses.length === 0 }
      const next = [created, ...savedAddresses]
      setSavedAddresses(next)
      mockDb.saveAddresses(next)
      setSelectedAddressId(created.id)
    }
    return true
  }

  const handlePlaceOrder = async (simulatedOutcome) => {
    const addr = getActiveAddress()
    if (!addr) return
    setSubmitting(true)
    setPaymentState('processing')
    try {
      const finalPaymentStatus =
        paymentMethod === 'Cash on Delivery' ? 'pending' : simulatedOutcome
      setPaymentState(finalPaymentStatus)

      if (finalPaymentStatus === 'failed' || finalPaymentStatus === 'cancelled') {
        toast.error(`Mock payment marked as ${finalPaymentStatus}. No charge was made.`)
        setSubmitting(false)
        return
      }

      const order = await orderService.createOrder({
        customer: user,
        items,
        shippingAddress: addr,
        paymentMethod,
        paymentStatus: finalPaymentStatus,
        totals: {
          subtotal: totals.subtotal,
          discount: totals.discount,
          shipping: selectedShipping.fee || totals.shipping,
          total: finalTotal,
        },
      })
      dispatch(clearCart())
      toast.success('Order placed in mock mode!')
      navigate('/checkout/success', { state: { order } })
    } catch (err) {
      setPaymentState('failed')
      toast.error(err?.message || 'Unable to place order')
    } finally {
      setSubmitting(false)
    }
  }

  if (items.length === 0 && step < 5) {
    return (
      <div className="container-page py-16 text-center">
        <PageMeta title="Checkout" />
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">Add items before proceeding to checkout.</p>
        <Link
          to="/products"
          className="mt-5 inline-flex h-10 items-center rounded-lg bg-[var(--color-primary)] px-5 text-sm font-semibold text-white"
        >
          Browse Products
        </Link>
      </div>
    )
  }

  return (
    <div className="container-page py-8 space-y-6">
      <PageMeta title="Checkout" />
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Checkout</h1>
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>
            <strong>Mock Checkout Mode:</strong> No real payment gateway (Razorpay/Stripe) is connected. Payment states are explicitly simulated for curriculum testing.
          </span>
        </div>
      </div>

      {/* Step Indicator */}
      <ol className="flex items-center justify-between gap-2 overflow-x-auto pb-2">
        {STEPS.map((s) => {
          const Icon = s.icon
          const active = step === s.id
          const done = step > s.id
          return (
            <li key={s.id} className="flex flex-1 items-center gap-2 min-w-[100px]">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                  active
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                    : done
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : 'border-[var(--color-border-strong)] bg-white text-[var(--color-text-muted)]'
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <span className={`text-xs font-semibold ${active ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-secondary)]'}`}>
                {s.label}
              </span>
            </li>
          )
        })}
      </ol>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="surface-card p-6 space-y-5">
            {step === 1 && (
              <>
                <h2 className="text-lg font-bold">1. Delivery Address</h2>
                <div className="space-y-3">
                  {savedAddresses.map((addr) => (
                    <label
                      key={addr.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${
                        selectedAddressId === addr.id
                          ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)]/50'
                          : 'border-[var(--color-border)]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="addr"
                        checked={selectedAddressId === addr.id}
                        onChange={() => setSelectedAddressId(addr.id)}
                        className="mt-1"
                      />
                      <div className="text-sm">
                        <p className="font-semibold">
                          {addr.fullName} <Badge variant="neutral" className="ml-1.5">{addr.type}</Badge>
                        </p>
                        <p className="text-[var(--color-text-secondary)]">
                          {addr.addressLine}, {addr.city}, {addr.state} — {addr.pincode}
                        </p>
                        <p className="text-xs text-[var(--color-text-muted)]">Phone: {addr.phone}</p>
                      </div>
                    </label>
                  ))}
                  <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-[var(--color-primary)]">
                    <input
                      type="radio"
                      name="addr"
                      checked={selectedAddressId === 'new'}
                      onChange={() => setSelectedAddressId('new')}
                    />
                    + Add a new delivery address
                  </label>
                </div>

                {selectedAddressId === 'new' && (
                  <div className="grid gap-4 pt-2 sm:grid-cols-2">
                    <Input label="Full name" required value={addressForm.fullName} onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })} />
                    <Input label="Phone number" required placeholder="10-digit mobile" value={addressForm.phone} onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })} />
                    <div className="sm:col-span-2">
                      <Input label="Street address / Flat / Area" required value={addressForm.addressLine} onChange={(e) => setAddressForm({ ...addressForm, addressLine: e.target.value })} />
                    </div>
                    <Input label="City" required value={addressForm.city} onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })} />
                    <Select label="State" value={addressForm.state} onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })} options={INDIAN_STATES.map((s) => ({ value: s, label: s }))} />
                    <Input label="Postal code (PIN)" required maxLength={6} placeholder="560038" value={addressForm.pincode} onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value.replace(/\D/g, '') })} />
                    <Select label="Address type" value={addressForm.type} onChange={(e) => setAddressForm({ ...addressForm, type: e.target.value })} options={[{ value: 'Home', label: 'Home' }, { value: 'Work', label: 'Work' }]} />
                  </div>
                )}
                <div className="flex justify-end pt-2">
                  <Button onClick={() => validateAddress() && setStep(2)}>Continue to Shipping</Button>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h2 className="text-lg font-bold">2. Shipping Method</h2>
                <div className="space-y-3">
                  {SHIPPING_OPTIONS.map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 ${
                        shippingId === opt.id ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)]/50' : 'border-[var(--color-border)]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input type="radio" name="ship" checked={shippingId === opt.id} onChange={() => setShippingId(opt.id)} />
                        <div>
                          <p className="text-sm font-semibold">{opt.label}</p>
                          <p className="text-xs text-[var(--color-text-muted)]">{opt.note}</p>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-emerald-700">
                        {opt.fee === 0 ? 'FREE' : formatCurrency(opt.fee)}
                      </span>
                    </label>
                  ))}
                </div>
                <div className="flex justify-between pt-2">
                  <Button variant="secondary" onClick={() => setStep(1)}>Back</Button>
                  <Button onClick={() => setStep(3)}>Review Order Summary</Button>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <h2 className="text-lg font-bold">3. Order Summary</h2>
                <div className="divide-y divide-[var(--color-border)]">
                  {items.map((item) => (
                    <div key={item.key} className="flex items-center gap-3 py-3">
                      <SmartImage src={item.image} alt={item.name} className="h-14 w-14 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-sm font-semibold">{item.name}</p>
                        <p className="text-xs text-[var(--color-text-muted)]">
                          Qty {item.quantity} • {item.sellerName}
                        </p>
                      </div>
                      <span className="text-sm font-bold">{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between pt-2">
                  <Button variant="secondary" onClick={() => setStep(2)}>Back</Button>
                  <Button onClick={() => setStep(4)}>Continue to Payment</Button>
                </div>
              </>
            )}

            {step === 4 && (
              <>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold">4. Payment Method</h2>
                  <Badge variant={PAYMENT_STATUS_META[paymentState]?.variant || 'neutral'}>
                    State: {PAYMENT_STATUS_META[paymentState]?.label || paymentState}
                  </Badge>
                </div>
                <div className="space-y-2.5">
                  {PAYMENT_OPTIONS.map((opt) => {
                    const Icon = opt.icon
                    return (
                      <label
                        key={opt.id}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 ${
                          paymentMethod === opt.id ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)]/50' : 'border-[var(--color-border)]'
                        }`}
                      >
                        <input type="radio" name="pay" checked={paymentMethod === opt.id} onChange={() => setPaymentMethod(opt.id)} />
                        <Icon className="h-4.5 w-4.5 text-[var(--color-primary)]" />
                        <div>
                          <p className="text-sm font-semibold">{opt.label}</p>
                          <p className="text-xs text-[var(--color-text-muted)]">{opt.note}</p>
                        </div>
                      </label>
                    )
                  })}
                </div>
                {paymentMethod === 'UPI' && (
                  <Input
                    label="UPI ID (Mock Only)"
                    placeholder="name@okhdfcbank"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                  />
                )}
                <div className="flex flex-wrap justify-between gap-2 pt-3">
                  <Button variant="secondary" onClick={() => setStep(3)}>Back</Button>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      loading={submitting}
                      onClick={() => handlePlaceOrder('failed')}
                    >
                      Test Failed State
                    </Button>
                    <Button
                      variant="accent"
                      loading={submitting}
                      onClick={() => handlePlaceOrder('mock_confirmed')}
                    >
                      {paymentMethod === 'Cash on Delivery' ? 'Place COD Order' : 'Confirm Mock Order'}
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <aside className="lg:col-span-4">
          <div className="surface-card sticky top-28 p-5 space-y-3 text-sm">
            <h3 className="font-bold text-[var(--color-text-primary)]">Price Breakdown</h3>
            <div className="flex justify-between text-[var(--color-text-secondary)]">
              <span>Items ({items.reduce((a, b) => a + b.quantity, 0)})</span>
              <span>{formatCurrency(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-emerald-600">
              <span>Savings</span>
              <span>- {formatCurrency(totals.discount)}</span>
            </div>
            <div className="flex justify-between text-[var(--color-text-secondary)]">
              <span>Shipping</span>
              <span>{(selectedShipping.fee || totals.shipping) === 0 ? 'FREE' : formatCurrency(selectedShipping.fee || totals.shipping)}</span>
            </div>
            <hr className="border-[var(--color-border)]" />
            <div className="flex justify-between text-base font-bold">
              <span>Total Payable</span>
              <span>{formatCurrency(finalTotal)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

export function CheckoutSuccessPage() {
  const { state } = useLocation()
  const order = state?.order

  return (
    <div className="container-page flex min-h-[65vh] items-center justify-center py-12">
      <PageMeta title="Order Confirmation" />
      <div className="surface-card w-full max-w-lg p-8 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Order Recorded!</h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Thank you for placing your order in Bazaara mock checkout mode. No real payment charge was processed.
        </p>
        {order && (
          <div className="rounded-xl bg-[var(--color-bg)] p-4 text-left text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-[var(--color-text-muted)]">Order ID</span>
              <strong className="text-[var(--color-text-primary)]">{order._id}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-text-muted)]">Total</span>
              <strong>{formatCurrency(order.totalAmount)}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-text-muted)]">Payment Status</span>
              <Badge variant={PAYMENT_STATUS_META[order.paymentStatus]?.variant || 'neutral'}>
                {PAYMENT_STATUS_META[order.paymentStatus]?.label || order.paymentStatus}
              </Badge>
            </div>
          </div>
        )}
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link to="/orders" className="inline-flex h-10 items-center rounded-lg bg-[var(--color-primary)] px-5 text-sm font-semibold text-white">
            View Orders
          </Link>
          <Link to="/products" className="inline-flex h-10 items-center rounded-lg border border-[var(--color-border-strong)] px-5 text-sm font-semibold">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  )
}
