import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Headphones,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react'
import { toast } from 'sonner'
import { productService } from '@/features/products/productService'
import { POPULAR_BRANDS } from '@/services/mock/mockEntities'
import { setAiAssistantOpen } from '@/store/uiSlice'
import { ProductCard } from '@/components/products/ProductCard'
import { ProductCardSkeleton } from '@/components/ui/DisplayPrimitives'
import { PageMeta, SmartImage } from '@/components/common/CommonComponents'

const HERO_SLIDES = [
  {
    badge: 'Winter Marketplace Sale',
    title: 'Upgrade Your Tech, Wardrobe & Home from Verified Sellers',
    description:
      'Discover curated Electronics, Handloom Fashion, and everyday essentials across India with transparent pricing in ₹ and fast delivery.',
    primaryTo: '/products',
    primaryLabel: 'Shop All Deals',
    secondaryTo: '/categories/electronics',
    secondaryLabel: 'Explore Electronics',
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=85',
    accent: 'from-indigo-950 via-indigo-900 to-slate-900',
  },
  {
    badge: 'Artisan Collection',
    title: 'Handloom Cotton & Craft Essentials Delivered Nationwide',
    description:
      'Support independent Indian makers directly through Bazaara multi-vendor storefronts with easy 7-day returns.',
    primaryTo: '/categories/fashion',
    primaryLabel: 'Shop Fashion',
    secondaryTo: '/seller/dashboard',
    secondaryLabel: 'Open Seller Hub',
    image:
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=85',
    accent: 'from-slate-900 via-indigo-950 to-emerald-950',
  },
  {
    badge: 'Up to 50% Off',
    title: 'Smart Home & Kitchen Upgrades Built to Last',
    description:
      'Shop top-rated tri-ply cookware, insulated steel flasks, and artisan coffee gear from trusted domestic brands.',
    primaryTo: '/categories/home-kitchen',
    primaryLabel: 'Shop Home & Kitchen',
    secondaryTo: '/products?sort=rating_desc',
    secondaryLabel: 'Top Rated Picks',
    image:
      'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1200&q=85',
    accent: 'from-slate-900 via-slate-800 to-indigo-950',
  },
]

const BENEFITS = [
  { icon: Truck, title: 'Free Delivery Over ₹999', desc: 'Fast pan-India tracked shipping' },
  { icon: ShieldCheck, title: 'Verified Sellers', desc: 'Quality & GST verified merchants' },
  { icon: RotateCcw, title: '7-Day Easy Returns', desc: 'Hassle-free doorstep pickup' },
  { icon: Headphones, title: 'Dedicated Support', desc: 'Quick help for buyers & sellers' },
]

function ProductRow({ title, subtitle, to, products, loading }) {
  return (
    <section className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--color-text-primary)] sm:text-2xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{subtitle}</p>
          )}
        </div>
        {to && (
          <Link
            to={to}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[var(--color-primary)] hover:underline"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
          : products.slice(0, 4).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
      </div>
    </section>
  )
}

export function HomePage() {
  const dispatch = useDispatch()
  const recentlyViewed = useSelector((state) => state.products.recentlyViewed)
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [slide, setSlide] = useState(0)
  const [newsletterEmail, setNewsletterEmail] = useState('')

  useEffect(() => {
    let active = true
    Promise.allSettled([productService.getAllForHome(), productService.getCategories()])
      .then(([prodRes, catRes]) => {
        if (!active) return
        if (prodRes.status === 'fulfilled') {
          setProducts(Array.isArray(prodRes.value) ? prodRes.value : [])
          setLoadError(null)
        } else {
          setLoadError(
            prodRes.reason?.message || 'Unable to load products right now. Please try again.'
          )
        }
        if (catRes.status === 'fulfilled') {
          setCategories(Array.isArray(catRes.value) ? catRes.value : [])
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [reloadKey])

  const handleRetryLoad = () => {
    setLoading(true)
    setLoadError(null)
    setReloadKey((k) => k + 1)
  }

  useEffect(() => {
    const id = window.setInterval(() => {
      setSlide((prev) => (prev + 1) % HERO_SLIDES.length)
    }, 6500)
    return () => window.clearInterval(id)
  }, [])

  const currentHero = HERO_SLIDES[slide]
  const topRated = [...products].sort((a, b) => (b.rating || 0) - (a.rating || 0))
  const dealsList = products.filter((p) => p.isDeal || (p.discountedPrice && p.discountedPrice < p.price))
  const deals = dealsList.length > 0 ? dealsList : products.slice(0, 4)
  const trendingList = products.filter((p) => p.isTrending)
  const trending = trendingList.length > 0 ? trendingList : products.slice(4, 8)
  const bestSellersList = products.filter((p) => p.isBestSeller)
  const bestSellers = bestSellersList.length > 0 ? bestSellersList : topRated.slice(0, 4)
  const newArrivalsList = products.filter((p) => p.isNewArrival)
  const newArrivals =
    newArrivalsList.length > 0
      ? newArrivalsList
      : [...products].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 4)

  const handleNewsletter = (e) => {
    e.preventDefault()
    if (!newsletterEmail.includes('@')) {
      toast.error('Please enter a valid email address.')
      return
    }
    toast.success('Subscribed to Bazaara updates (mock)', {
      description: `Deals will be highlighted for ${newsletterEmail}.`,
    })
    setNewsletterEmail('')
  }

  return (
    <div className="space-y-14 pb-8">
      <PageMeta
        title="Home"
        description="Shop electronics, fashion, home essentials, beauty & more from verified Indian sellers on Bazaara."
      />

      {/* Hero Carousel */}
      <section className="container-page pt-5">
        <div
          className={`relative overflow-hidden rounded-[var(--radius-xl)] bg-gradient-to-br ${currentHero.accent} text-white shadow-lg`}
        >
          <div className="grid min-h-[380px] items-center gap-8 px-6 py-10 sm:px-10 lg:grid-cols-12 lg:px-14 lg:py-12">
            <div className="space-y-5 lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-indigo-100 backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" />
                {currentHero.badge}
              </span>
              <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                {currentHero.title}
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-indigo-100/90 sm:text-base">
                {currentHero.description}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to={currentHero.primaryTo}
                  className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-md)] bg-white px-5 text-sm font-semibold text-[var(--color-primary-900)] shadow-sm transition hover:bg-indigo-50"
                >
                  {currentHero.primaryLabel} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to={currentHero.secondaryTo}
                  className="inline-flex h-11 items-center rounded-[var(--radius-md)] border border-white/30 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
                >
                  {currentHero.secondaryLabel}
                </Link>
              </div>
            </div>
            <div className="hidden lg:col-span-5 lg:block">
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-white/10 p-2 shadow-2xl">
                <SmartImage
                  src={currentHero.image}
                  alt={currentHero.title}
                  className="aspect-[4/3] w-full rounded-xl object-cover"
                />
              </div>
            </div>
          </div>

          <div className="absolute bottom-4 right-5 flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous banner"
              onClick={() => setSlide((s) => (s - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-1.5">
              {HERO_SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setSlide(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === slide ? 'w-6 bg-white' : 'w-1.5 bg-white/40'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              aria-label="Next banner"
              onClick={() => setSlide((s) => (s + 1) % HERO_SLIDES.length)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Customer Benefits */}
      <section className="container-page">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="surface-card flex items-center gap-3.5 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--color-text-primary)]">{title}</p>
                <p className="text-xs text-[var(--color-text-muted)]">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Categories */}
      <section className="container-page space-y-5">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-xl font-bold text-[var(--color-text-primary)] sm:text-2xl">
              Shop by Category
            </h2>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              Explore curated collections across top departments
            </p>
          </div>
          <Link to="/products" className="text-sm font-semibold text-[var(--color-primary)] hover:underline">
            All categories
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:grid-cols-8">
          {categories.map((cat) => (
            <Link
              key={cat._id || cat.id || cat.slug}
              to={`/categories/${cat.slug}`}
              className="group surface-card flex flex-col items-center p-2.5 text-center transition hover:border-[var(--color-primary-200)] hover:shadow-md"
            >
              <div className="aspect-square w-full overflow-hidden rounded-lg bg-slate-100">
                <SmartImage
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <span className="mt-2 line-clamp-1 text-xs font-semibold text-[var(--color-text-primary)] group-hover:text-[var(--color-primary)]">
                {cat.name}
              </span>
              <span className="text-[10px] text-[var(--color-text-muted)]">{cat.itemCount} items</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Today's Deals */}
      <div className="container-page">
        {loadError && !loading && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <span>{loadError} (Render free tier can take ~30s to wake up.)</span>
            <button
              type="button"
              onClick={handleRetryLoad}
              className="rounded-lg bg-[var(--color-primary)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--color-primary-hover)]"
            >
              Retry
            </button>
          </div>
        )}
        <ProductRow
          title="Today's Best Deals"
          subtitle="Limited-time price drops from verified sellers"
          to="/products?sort=popular"
          products={deals}
          loading={loading}
        />
      </div>

      {/* AI Assistant Promo Banner */}
      <section className="container-page">
        <div className="flex flex-col items-start justify-between gap-5 rounded-[var(--radius-xl)] border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-emerald-50 p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-800">
              <Sparkles className="h-3 w-3" /> Preview Interface
            </span>
            <h2 className="text-lg font-bold text-[var(--color-text-primary)] sm:text-xl">
              Not sure what to pick? Try the Bazaara Shopping Assistant
            </h2>
            <p className="max-w-2xl text-sm text-[var(--color-text-secondary)]">
              Filter recommendations by category or budget in ₹ using our modular AI assistant UI (mock responses today, ready for live LLM streaming).
            </p>
          </div>
          <button
            type="button"
            onClick={() => dispatch(setAiAssistantOpen(true))}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)]"
          >
            <Sparkles className="h-4 w-4" /> Open Assistant
          </button>
        </div>
      </section>

      <div className="container-page">
        <ProductRow
          title="Trending Now"
          subtitle="Most viewed picks across Bazaara this week"
          to="/products?sort=popular"
          products={trending}
          loading={loading}
        />
      </div>

      <div className="container-page">
        <ProductRow
          title="Best Sellers"
          subtitle="Proven customer favorites with top repeat orders"
          to="/products"
          products={bestSellers}
          loading={loading}
        />
      </div>

      {/* Popular Brands */}
      <section className="container-page space-y-4">
        <h2 className="text-xl font-bold text-[var(--color-text-primary)] sm:text-2xl">
          Popular Brands
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {POPULAR_BRANDS.map((brand) => (
            <Link
              key={brand}
              to={`/products?brand=${encodeURIComponent(brand)}`}
              className="surface-card flex h-16 items-center justify-center text-sm font-bold tracking-wide text-[var(--color-text-secondary)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            >
              {brand}
            </Link>
          ))}
        </div>
      </section>

      <div className="container-page">
        <ProductRow
          title="New Arrivals"
          subtitle="Freshly listed products added by marketplace sellers"
          to="/products?sort=newest"
          products={newArrivals}
          loading={loading}
        />
      </div>

      <div className="container-page">
        <ProductRow
          title="Top-Rated Picks"
          subtitle="Highest customer satisfaction ratings"
          to="/products?sort=rating_desc"
          products={topRated}
          loading={loading}
        />
      </div>

      {recentlyViewed.length > 0 && (
        <div className="container-page">
          <ProductRow
            title="Recently Viewed"
            subtitle="Pick up where you left off"
            products={recentlyViewed}
            loading={false}
          />
        </div>
      )}

      {/* Newsletter */}
      <section className="container-page">
        <div className="rounded-[var(--radius-xl)] bg-[var(--color-primary-900)] px-6 py-10 text-center text-white sm:px-12">
          <h2 className="text-2xl font-bold text-white">Get seasonal deals straight to your inbox</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-indigo-200">
            Weekly drops, early sale access, and handpicked recommendations. No spam, unsubscribe anytime.
          </p>
          <form
            onSubmit={handleNewsletter}
            className="mx-auto mt-6 flex max-w-md flex-col gap-2.5 sm:flex-row"
          >
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="h-11 flex-1 rounded-[var(--radius-md)] bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              className="h-11 rounded-[var(--radius-md)] bg-[var(--color-accent)] px-6 text-sm font-semibold text-white hover:bg-[var(--color-accent-700)]"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}
