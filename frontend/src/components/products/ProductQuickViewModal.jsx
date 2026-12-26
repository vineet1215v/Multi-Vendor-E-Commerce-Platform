import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ShoppingCart, ArrowRight } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'sonner'
import { setQuickViewProduct } from '@/store/uiSlice'
import { addToCart } from '@/features/cart/cartSlice'
import { selectIsWishlisted, toggleWishlist } from '@/features/wishlist/wishlistSlice'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/DisplayPrimitives'
import { PriceDisplay, QuantitySelector, RatingStars, SmartImage } from '@/components/common/CommonComponents'

export function ProductQuickViewModal() {
  const dispatch = useDispatch()
  const product = useSelector((state) => state.ui.quickViewProduct)
  const wishlisted = useSelector(selectIsWishlisted(product?._id))
  const [quantity, setQuantity] = useState(1)

  const handleClose = () => {
    setQuantity(1)
    dispatch(setQuickViewProduct(null))
  }

  if (!product) return null

  const outOfStock = (product.stock ?? 0) <= 0

  return (
    <Modal open={Boolean(product)} onClose={handleClose} size="lg" title="Quick Preview">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="overflow-hidden rounded-[var(--radius-lg)] bg-slate-100">
          <SmartImage
            src={product.images?.[0]}
            alt={product.name}
            className="aspect-square w-full object-cover"
          />
        </div>
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <Badge variant="primary">{product.category}</Badge>
            {product.brand && <span className="text-xs font-medium text-[var(--color-text-muted)]">{product.brand}</span>}
          </div>
          <h3 className="mt-2 text-lg font-bold text-[var(--color-text-primary)]">
            {product.name}
          </h3>
          <div className="mt-2">
            <RatingStars rating={product.rating} count={product.reviewCount} size="md" />
          </div>
          <div className="mt-3">
            <PriceDisplay product={product} size="lg" />
          </div>
          <p className="mt-3 line-clamp-3 text-sm text-[var(--color-text-secondary)]">
            {product.description}
          </p>
          <p className="mt-3 text-xs text-[var(--color-text-muted)]">
            Sold by{' '}
            <span className="font-medium text-[var(--color-text-primary)]">
              {product.seller?.name || 'Verified Seller'}
            </span>
          </p>
          <div className="mt-5 flex items-center gap-3">
            <QuantitySelector value={quantity} onChange={setQuantity} max={Math.max(1, product.stock || 1)} />
            <Button
              className="flex-1"
              disabled={outOfStock}
              leftIcon={<ShoppingCart className="h-4 w-4" />}
              onClick={() => {
                dispatch(addToCart({ product, quantity }))
                toast.success('Added to cart', { description: `${quantity} × ${product.name}` })
                handleClose()
              }}
            >
              {outOfStock ? 'Out of Stock' : 'Add to Cart'}
            </Button>
            <Button
              variant="secondary"
              size="icon"
              aria-label="Toggle wishlist"
              onClick={() => {
                dispatch(toggleWishlist(product))
                toast(wishlisted ? 'Removed from wishlist' : 'Saved to wishlist')
              }}
            >
              <Heart className={`h-4 w-4 ${wishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
            </Button>
          </div>
          <Link
            to={`/products/${product._id}`}
            onClick={handleClose}
            className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[var(--color-primary)] hover:underline"
          >
            View full details <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </Modal>
  )
}
