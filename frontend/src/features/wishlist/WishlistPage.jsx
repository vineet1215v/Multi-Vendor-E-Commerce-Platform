import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Heart, ShoppingCart, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { removeFromWishlist, selectWishlistItems } from './wishlistSlice'
import { addToCart } from '@/features/cart/cartSlice'
import { EmptyState } from '@/components/ui/Feedback'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/DisplayPrimitives'
import { PageMeta, PriceDisplay, SmartImage } from '@/components/common/CommonComponents'

export function WishlistPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const items = useSelector(selectWishlistItems)

  return (
    <div className="container-page py-8 space-y-6">
      <PageMeta title="Wishlist" />
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">
          My Wishlist ({items.length})
        </h1>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart icon on any product to save it here for easy comparison."
          actionLabel="Explore Products"
          onAction={() => navigate('/products')}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((product) => {
            const outOfStock = (product.stock ?? 0) <= 0
            return (
              <div key={product._id} className="surface-card flex flex-col overflow-hidden">
                <Link to={`/products/${product._id}`} className="aspect-[4/3] bg-slate-100">
                  <SmartImage src={product.images?.[0]} alt={product.name} className="h-full w-full object-cover" />
                </Link>
                <div className="flex flex-1 flex-col p-3.5 space-y-2">
                  <Badge variant={outOfStock ? 'danger' : 'success'} className="w-fit">
                    {outOfStock ? 'Out of Stock' : 'In Stock'}
                  </Badge>
                  <Link
                    to={`/products/${product._id}`}
                    className="line-clamp-2 text-sm font-semibold hover:text-[var(--color-primary)]"
                  >
                    {product.name}
                  </Link>
                  <PriceDisplay product={product} />
                  <div className="mt-auto flex gap-2 pt-3">
                    <Button
                      size="sm"
                      disabled={outOfStock}
                      className="flex-1"
                      leftIcon={<ShoppingCart className="h-3.5 w-3.5" />}
                      onClick={() => {
                        dispatch(addToCart({ product, quantity: 1 }))
                        dispatch(removeFromWishlist(product._id))
                        toast.success('Moved to cart')
                      }}
                    >
                      Move to Cart
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      aria-label="Remove from wishlist"
                      onClick={() => {
                        dispatch(removeFromWishlist(product._id))
                        toast('Removed from wishlist')
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
