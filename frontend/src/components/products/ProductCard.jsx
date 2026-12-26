import { Link } from 'react-router-dom'
import { Eye, Heart, ShoppingCart } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'sonner'
import { addToCart } from '@/features/cart/cartSlice'
import { selectIsWishlisted, toggleWishlist } from '@/features/wishlist/wishlistSlice'
import { setQuickViewProduct } from '@/store/uiSlice'
import { getDiscountPercent } from '@/utils/formatters'
import { PriceDisplay, RatingStars, SmartImage } from '@/components/common/CommonComponents'
import { Badge } from '@/components/ui/DisplayPrimitives'
import { cn } from '@/utils/cn'

export function ProductCard({ product, className }) {
  const dispatch = useDispatch()
  const wishlisted = useSelector(selectIsWishlisted(product._id))
  const discount = getDiscountPercent(product.price, product.discountedPrice)
  const outOfStock = (product.stock ?? 0) <= 0

  const handleAdd = (e) => {
    e.preventDefault()
    if (outOfStock) return
    dispatch(addToCart({ product, quantity: 1 }))
    toast.success(`Added to cart`, { description: product.name })
  }

  const handleWishlist = (e) => {
    e.preventDefault()
    dispatch(toggleWishlist(product))
    toast(wishlisted ? 'Removed from wishlist' : 'Saved to wishlist', {
      description: product.name,
    })
  }

  const handleQuickView = (e) => {
    e.preventDefault()
    dispatch(setQuickViewProduct(product))
  }

  return (
    <div
      className={cn(
        'group surface-card flex flex-col overflow-hidden transition-shadow duration-200 hover:shadow-md',
        className
      )}
    >
      <Link to={`/products/${product._id}`} className="relative block aspect-[4/3] overflow-hidden bg-slate-100">
        <SmartImage
          src={product.images?.[0]}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute left-2.5 top-2.5 flex flex-col gap-1">
          {discount >= 10 && (
            <Badge variant="dark" className="px-2 py-0.5 text-[11px] font-semibold">
              -{discount}%
            </Badge>
          )}
          {outOfStock && <Badge variant="danger">Out of Stock</Badge>}
          {!outOfStock && product.stock <= 5 && (
            <Badge variant="warning">Only {product.stock} left</Badge>
          )}
        </div>
        <div className="absolute right-2.5 top-2.5 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-sm transition-colors hover:bg-white',
              wishlisted ? 'text-rose-500' : 'text-slate-600 hover:text-rose-500'
            )}
          >
            <Heart className={cn('h-4 w-4', wishlisted && 'fill-current')} />
          </button>
          <button
            type="button"
            onClick={handleQuickView}
            aria-label="Quick view product"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-600 opacity-100 shadow-sm transition-all hover:bg-white hover:text-[var(--color-primary)] sm:opacity-0 sm:group-hover:opacity-100"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-3.5">
        <div className="mb-1 flex items-center justify-between gap-2 text-xs text-[var(--color-text-muted)]">
          <span className="truncate font-medium uppercase tracking-wide">
            {product.brand || product.category}
          </span>
          {product.seller?.name && (
            <span className="hidden truncate text-[11px] sm:inline">{product.seller.name}</span>
          )}
        </div>
        <Link
          to={`/products/${product._id}`}
          className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-[var(--color-text-primary)] hover:text-[var(--color-primary)]"
        >
          {product.name}
        </Link>
        <div className="mt-1.5">
          <RatingStars rating={product.rating} count={product.reviewCount} />
        </div>
        <div className="mt-auto pt-3">
          <PriceDisplay product={product} size="md" />
          <button
            type="button"
            disabled={outOfStock}
            onClick={handleAdd}
            className={cn(
              'mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-[var(--radius-sm)] text-xs font-semibold transition-colors',
              outOfStock
                ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                : 'bg-[var(--color-primary-soft)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white'
            )}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {outOfStock ? 'Unavailable' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  )
}
