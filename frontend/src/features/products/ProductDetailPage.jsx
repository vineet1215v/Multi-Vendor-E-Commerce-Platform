import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  CheckCircle2,
  Heart,
  MapPin,
  ShieldCheck,
  ShoppingCart,
  Store,
  Truck,
  Zap,
  ZoomIn,
} from 'lucide-react'
import { toast } from 'sonner'
import { productService } from './productService'
import { trackRecentlyViewed } from './productSlice'
import { addToCart } from '@/features/cart/cartSlice'
import { selectIsWishlisted, toggleWishlist } from '@/features/wishlist/wishlistSlice'
import { ProductCard } from '@/components/products/ProductCard'
import { Badge, Skeleton } from '@/components/ui/DisplayPrimitives'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { ErrorState } from '@/components/ui/Feedback'
import {
  PageMeta,
  PriceDisplay,
  QuantitySelector,
  RatingStars,
  SmartImage,
} from '@/components/common/CommonComponents'
import { formatDate } from '@/utils/formatters'

export function ProductDetailPage() {
  const { id } = useParams()
  return <ProductDetailContent key={id} id={id} />
}

function ProductDetailContent({ id }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const user = useSelector((state) => state.auth.user)
  const location = useSelector((state) => state.ui.location)
  const recentlyViewed = useSelector((state) => state.products.recentlyViewed)

  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [activeImage, setActiveImage] = useState(0)
  const [zoomOpen, setZoomOpen] = useState(false)
  const [selectedColor, setSelectedColor] = useState('')
  const [selectedSize, setSelectedSize] = useState('')
  const [quantity, setQuantity] = useState(1)

  const [revRating, setRevRating] = useState(5)
  const [revTitle, setRevTitle] = useState('')
  const [revComment, setRevComment] = useState('')
  const [revSubmitting, setRevSubmitting] = useState(false)

  const wishlisted = useSelector(selectIsWishlisted(product?._id))

  useEffect(() => {
    let active = true

    Promise.all([
      productService.getProductById(id),
      productService.getAllForHome(),
      productService.getReviews(id),
    ])
      .then(([item, all, revs]) => {
        if (!active) return
        setProduct(item)
        setSelectedColor(item.colors?.[0] || '')
        setSelectedSize(item.sizes?.[0] || '')
        setRelated(all.filter((p) => p._id !== item._id && p.category === item.category).slice(0, 4))
        setReviews(revs)
        dispatch(trackRecentlyViewed(item))
      })
      .catch((err) => {
        if (!active) return
        setError(err?.message || 'Product not found.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id, dispatch])

  const handleAddToCart = (redirectToCheckout = false) => {
    if (!product || product.stock <= 0) return
    dispatch(
      addToCart({
        product,
        quantity,
        variant: { color: selectedColor, size: selectedSize },
      })
    )
    toast.success('Added to cart', { description: `${quantity} × ${product.name}` })
    if (redirectToCheckout) navigate('/checkout')
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    if (!revTitle.trim() || !revComment.trim()) {
      toast.error('Please enter both a review headline and comment.')
      return
    }
    setRevSubmitting(true)
    try {
      const added = await productService.addReview({
        productId: product._id,
        userName: user?.name || 'Guest Buyer',
        rating: revRating,
        title: revTitle,
        comment: revComment,
      })
      setReviews((prev) => [added, ...prev])
      setRevTitle('')
      setRevComment('')
      toast.success('Review submitted (mock)')
    } finally {
      setRevSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="container-page py-8 grid gap-8 lg:grid-cols-2">
        <Skeleton className="aspect-square w-full rounded-2xl" />
        <div className="space-y-4">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-10 w-5/6" />
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="container-page py-16">
        <ErrorState
          title="Product Unavailable"
          message={error || 'This product could not be found.'}
          onRetry={() => navigate('/products')}
        />
      </div>
    )
  }

  const outOfStock = (product.stock ?? 0) <= 0
  const images = product.images?.length ? product.images : ['']

  return (
    <div className="container-page py-8 space-y-12">
      <PageMeta title={product.name} description={product.description} />

      <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-text-muted)]">
        <Link to="/" className="hover:text-[var(--color-primary)]">Home</Link>
        {' / '}
        <Link to={`/categories/${product.categorySlug || 'all'}`} className="hover:text-[var(--color-primary)]">
          {product.category}
        </Link>
        {' / '}
        <span className="text-[var(--color-text-primary)]">{product.name}</span>
      </nav>

      {/* Main Product Section */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="space-y-3 lg:col-span-6">
          <div className="group relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-white">
            <SmartImage
              src={images[activeImage]}
              alt={product.name}
              className="aspect-square w-full object-cover"
            />
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="Enlarge image"
              className="absolute bottom-3 right-3 flex h-9 items-center gap-1.5 rounded-full bg-white/95 px-3 text-xs font-semibold text-slate-700 shadow-sm hover:bg-white"
            >
              <ZoomIn className="h-4 w-4" /> Zoom
            </button>
          </div>
          {images.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 ${
                    idx === activeImage ? 'border-[var(--color-primary)]' : 'border-[var(--color-border)]'
                  }`}
                >
                  <SmartImage src={img} alt={`${product.name} ${idx + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-5 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">{product.category}</Badge>
            {product.brand && <Badge variant="neutral">{product.brand}</Badge>}
            <span className="text-xs text-[var(--color-text-muted)]">SKU: {product.sku}</span>
          </div>

          <h1 className="text-2xl font-bold leading-snug text-[var(--color-text-primary)] sm:text-3xl">
            {product.name}
          </h1>

          <div className="flex flex-wrap items-center gap-3">
            <RatingStars rating={product.rating} count={product.reviewCount} size="md" />
            <span className="text-xs font-medium text-[var(--color-text-muted)]">
              • {(product.soldCount || 0).toLocaleString('en-IN')}+ sold
            </span>
          </div>

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
            <PriceDisplay product={product} size="lg" />
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Inclusive of all taxes • Eligible for UPI, Cards & COD
            </p>
            <div className="mt-3 flex items-center gap-2">
              {outOfStock ? (
                <Badge variant="danger">Out of Stock</Badge>
              ) : product.stock <= 5 ? (
                <Badge variant="warning">Only {product.stock} left — order soon</Badge>
              ) : (
                <Badge variant="success" dot>
                  In Stock ({product.stock} available)
                </Badge>
              )}
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
            {product.description}
          </p>

          {/* Variants */}
          {product.colors?.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                Color: <span className="text-[var(--color-text-primary)]">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      selectedColor === color
                        ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]'
                        : 'border-[var(--color-border-strong)] bg-white hover:border-slate-400'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.sizes?.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                Size: <span className="text-[var(--color-text-primary)]">{selectedSize}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`h-9 min-w-[2.75rem] rounded-lg border px-3 text-xs font-semibold transition ${
                      selectedSize === size
                        ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                        : 'border-[var(--color-border-strong)] bg-white hover:border-slate-400'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <QuantitySelector value={quantity} onChange={setQuantity} max={Math.max(1, product.stock || 1)} />
            <Button
              size="lg"
              disabled={outOfStock}
              onClick={() => handleAddToCart(false)}
              leftIcon={<ShoppingCart className="h-4 w-4" />}
              className="flex-1 min-w-[140px]"
            >
              Add to Cart
            </Button>
            <Button
              size="lg"
              variant="accent"
              disabled={outOfStock}
              onClick={() => handleAddToCart(true)}
              leftIcon={<Zap className="h-4 w-4" />}
              className="flex-1 min-w-[130px]"
            >
              Buy Now
            </Button>
            <Button
              size="lg"
              variant="secondary"
              aria-label="Toggle wishlist"
              onClick={() => {
                dispatch(toggleWishlist(product))
                toast(wishlisted ? 'Removed from wishlist' : 'Saved to wishlist')
              }}
            >
              <Heart className={`h-4 w-4 ${wishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
            </Button>
          </div>

          {/* Delivery & Seller Info */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="surface-card flex items-start gap-3 p-3.5 text-xs">
              <Truck className="mt-0.5 h-4 w-4 text-[var(--color-primary)] shrink-0" />
              <div>
                <p className="font-semibold text-[var(--color-text-primary)]">
                  Estimated Delivery: 3–4 days
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[var(--color-text-muted)]">
                  <MapPin className="h-3 w-3" /> {location.city} ({location.pincode})
                </p>
              </div>
            </div>
            <div className="surface-card flex items-start gap-3 p-3.5 text-xs">
              <Store className="mt-0.5 h-4 w-4 text-[var(--color-accent)] shrink-0" />
              <div>
                <p className="font-semibold text-[var(--color-text-primary)]">
                  Sold by {product.seller?.name || 'Verified Seller'}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[var(--color-text-muted)]">
                  <ShieldCheck className="h-3 w-3 text-emerald-600" /> {product.seller?.rating || 4.7}★ Seller Rating
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications */}
      {product.specs && (
        <section className="surface-card p-6">
          <h2 className="mb-4 text-lg font-bold text-[var(--color-text-primary)]">Specifications</h2>
          <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {Object.entries(product.specs).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-[var(--color-border)] pb-2.5 text-sm">
                <dt className="font-medium text-[var(--color-text-muted)]">{k}</dt>
                <dd className="text-right font-semibold text-[var(--color-text-primary)]">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* Customer Reviews */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <h2 className="text-lg font-bold text-[var(--color-text-primary)]">
            Customer Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <div className="surface-card p-6 text-sm text-[var(--color-text-muted)]">
              No reviews yet. Be the first to share feedback on this product!
            </div>
          ) : (
            reviews.map((rev) => (
              <div key={rev.id} className="surface-card p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <RatingStars rating={rev.rating} />
                  <span className="text-xs text-[var(--color-text-muted)]">{formatDate(rev.createdAt)}</span>
                </div>
                <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">{rev.title}</h3>
                <p className="text-sm text-[var(--color-text-secondary)]">{rev.comment}</p>
                <p className="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
                  <span>{rev.userName}</span>
                  {rev.verified && (
                    <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Verified Buyer
                    </span>
                  )}
                </p>
              </div>
            ))
          )}
        </div>

        <div className="lg:col-span-5">
          <form onSubmit={handleReviewSubmit} className="surface-card space-y-4 p-5">
            <h3 className="text-base font-bold text-[var(--color-text-primary)]">Write a Review</h3>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--color-text-muted)]">Rating</label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRevRating(star)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                      revRating >= star
                        ? 'border-amber-300 bg-amber-50 text-amber-700'
                        : 'border-[var(--color-border)] text-slate-400'
                    }`}
                  >
                    {star}★
                  </button>
                ))}
              </div>
            </div>
            <input
              value={revTitle}
              onChange={(e) => setRevTitle(e.target.value)}
              placeholder="Review headline"
              className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
            />
            <textarea
              rows={3}
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
              placeholder="Share what you liked or disliked..."
              className="w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 py-2 text-sm"
            />
            <Button type="submit" loading={revSubmitting} className="w-full">
              Submit Review (Mock)
            </Button>
          </form>
        </div>
      </section>

      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-[var(--color-text-primary)]">Related Products</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}

      {recentlyViewed.length > 1 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-[var(--color-text-primary)]">Recently Viewed</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recentlyViewed
              .filter((p) => p._id !== product._id)
              .slice(0, 4)
              .map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
          </div>
        </section>
      )}

      <Modal open={zoomOpen} onClose={() => setZoomOpen(false)} size="xl" title={product.name}>
        <SmartImage src={images[activeImage]} alt={product.name} className="mx-auto max-h-[75vh] w-auto rounded-xl object-contain" />
      </Modal>
    </div>
  )
}
