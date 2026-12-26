import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Bookmark, ShoppingBag, Store, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import {
  moveSavedToCart,
  removeFromCart,
  removeSavedItem,
  saveForLater,
  selectCartGroupedBySeller,
  selectCartTotals,
  selectSavedItems,
  updateCartQuantity,
} from './cartSlice'
import { EmptyState } from '@/components/ui/Feedback'
import { Button } from '@/components/ui/Button'
import { PageMeta, QuantitySelector, SmartImage } from '@/components/common/CommonComponents'
import { formatCurrency } from '@/utils/formatters'

export function CartPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const groups = useSelector(selectCartGroupedBySeller)
  const saved = useSelector(selectSavedItems)
  const totals = useSelector(selectCartTotals)

  return (
    <div className="container-page py-8 space-y-8">
      <PageMeta title="Shopping Cart" />
      <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Shopping Cart</h1>

      {groups.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Looks like you haven't added any products yet. Discover top picks from verified sellers."
          actionLabel="Continue Shopping"
          onAction={() => navigate('/products')}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Seller-grouped Items */}
          <div className="space-y-4 lg:col-span-8">
            {groups.map((group) => (
              <div key={group.sellerId} className="surface-card overflow-hidden">
                <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-bg)] px-5 py-3 text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-[var(--color-text-primary)]">
                    <Store className="h-4 w-4 text-[var(--color-primary)]" />
                    Sold by {group.sellerName}
                  </span>
                  <span className="text-[var(--color-text-muted)]">
                    Subtotal: <strong className="text-[var(--color-text-primary)]">{formatCurrency(group.subtotal)}</strong>
                  </span>
                </div>

                <div className="divide-y divide-[var(--color-border)]">
                  {group.items.map((item) => (
                    <div key={item.key} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                      <Link to={`/products/${item.productId}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                        <SmartImage src={item.image} alt={item.name} className="h-full w-full object-cover" />
                      </Link>
                      <div className="min-w-0 flex-1 space-y-1">
                        <Link
                          to={`/products/${item.productId}`}
                          className="line-clamp-2 text-sm font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-primary)]"
                        >
                          {item.name}
                        </Link>
                        <div className="flex flex-wrap gap-2 text-xs text-[var(--color-text-muted)]">
                          {item.color && <span>Color: {item.color}</span>}
                          {item.size && <span>Size: {item.size}</span>}
                          <span className="text-emerald-600 font-medium">In Stock ({item.stock})</span>
                        </div>
                        <div className="flex items-baseline gap-2 pt-1">
                          <span className="text-sm font-bold">{formatCurrency(item.price)}</span>
                          {item.mrp > item.price && (
                            <span className="text-xs text-[var(--color-text-muted)] line-through">
                              {formatCurrency(item.mrp)}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-3 pt-2">
                          <QuantitySelector
                            size="sm"
                            value={item.quantity}
                            max={Math.max(1, item.stock || 99)}
                            onChange={(q) => dispatch(updateCartQuantity({ key: item.key, quantity: q }))}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              dispatch(saveForLater(item.key))
                              toast('Saved for later')
                            }}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
                          >
                            <Bookmark className="h-3.5 w-3.5" /> Save for later
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              dispatch(removeFromCart(item.key))
                              toast('Removed from cart')
                            }}
                            className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Remove
                          </button>
                        </div>
                      </div>
                      <div className="text-left sm:text-right">
                        <p className="text-xs text-[var(--color-text-muted)]">Item Subtotal</p>
                        <p className="text-base font-bold text-[var(--color-text-primary)]">
                          {formatCurrency(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <aside className="lg:col-span-4">
            <div className="surface-card sticky top-28 space-y-4 p-5">
              <h2 className="text-base font-bold text-[var(--color-text-primary)]">Order Summary</h2>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-[var(--color-text-secondary)]">
                  <span>MRP Total</span>
                  <span>{formatCurrency(totals.mrpTotal)}</span>
                </div>
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Product Discount</span>
                  <span>- {formatCurrency(totals.discount)}</span>
                </div>
                <div className="flex justify-between text-[var(--color-text-secondary)]">
                  <span>Delivery Charges</span>
                  <span>{totals.shipping === 0 ? <strong className="text-emerald-600">FREE</strong> : formatCurrency(totals.shipping)}</span>
                </div>
                <hr className="border-[var(--color-border)]" />
                <div className="flex justify-between text-base font-bold text-[var(--color-text-primary)]">
                  <span>Total Amount</span>
                  <span>{formatCurrency(totals.total)}</span>
                </div>
              </div>
              {totals.discount > 0 && (
                <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
                  You save {formatCurrency(totals.discount)} on this order!
                </p>
              )}
              <Button size="lg" className="w-full" onClick={() => navigate('/checkout')}>
                Proceed to Checkout
              </Button>
              <Link
                to="/products"
                className="block text-center text-xs font-semibold text-[var(--color-primary)] hover:underline"
              >
                Continue Shopping
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Saved for Later */}
      {saved.length > 0 && (
        <section className="space-y-4 pt-4">
          <h2 className="text-lg font-bold text-[var(--color-text-primary)]">
            Saved for Later ({saved.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {saved.map((item) => (
              <div key={item.key} className="surface-card flex flex-col p-3.5 space-y-2">
                <SmartImage src={item.image} alt={item.name} className="aspect-[4/3] w-full rounded-lg object-cover" />
                <p className="line-clamp-2 text-sm font-semibold">{item.name}</p>
                <p className="text-sm font-bold">{formatCurrency(item.price)}</p>
                <div className="mt-auto flex gap-2 pt-2">
                  <Button size="xs" className="flex-1" onClick={() => dispatch(moveSavedToCart(item.key))}>
                    Move to Cart
                  </Button>
                  <Button size="xs" variant="secondary" onClick={() => dispatch(removeSavedItem(item.key))}>
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
