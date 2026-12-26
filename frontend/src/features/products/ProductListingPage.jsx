import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Filter, SlidersHorizontal, X } from 'lucide-react'
import { fetchProducts } from '@/features/products/productSlice'
import { productService } from './productService'
import { POPULAR_BRANDS } from '@/services/mock/mockEntities'
import { SORT_OPTIONS } from '@/constants/marketplace'
import { ProductCard } from '@/components/products/ProductCard'
import { ProductCardSkeleton } from '@/components/ui/DisplayPrimitives'
import { EmptyState, ErrorState, Pagination } from '@/components/ui/Feedback'
import { Button } from '@/components/ui/Button'
import { PageMeta } from '@/components/common/CommonComponents'

export function ProductListingPage() {
  const dispatch = useDispatch()
  const { slug } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const { items, meta, loading, error } = useSelector((state) => state.products)
  const [categories, setCategories] = useState([])
  const [drawerOpen, setDrawerOpen] = useState(false)

  const search = searchParams.get('search') || ''
  const category = slug || searchParams.get('category') || 'all'
  const selectedBrandParam = searchParams.get('brand')
  const [brands, setBrands] = useState(() => (selectedBrandParam ? [selectedBrandParam] : []))
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '')
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '')
  const [minRating, setMinRating] = useState('')
  const [minDiscount, setMinDiscount] = useState('')
  const [inStockOnly, setInStockOnly] = useState(false)
  const sort = searchParams.get('sort') || 'relevance'
  const page = Number(searchParams.get('page')) || 1

  useEffect(() => {
    productService.getCategories().then(setCategories)
  }, [])

  useEffect(() => {
    dispatch(
      fetchProducts({
        search,
        category,
        brands,
        minPrice,
        maxPrice,
        minRating,
        minDiscount,
        inStockOnly,
        sort,
        page,
        limit: 12,
      })
    )
  }, [dispatch, search, category, brands, minPrice, maxPrice, minRating, minDiscount, inStockOnly, sort, page])

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (!value || value === 'all') next.delete(key)
    else next.set(key, value)
    if (key !== 'page') next.delete('page')
    setSearchParams(next)
  }

  const toggleBrand = (brand) => {
    setBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    )
    if (page !== 1) updateParam('page', '1')
  }

  const clearAll = () => {
    setBrands([])
    setMinPrice('')
    setMaxPrice('')
    setMinRating('')
    setMinDiscount('')
    setInStockOnly(false)
    setSearchParams({})
  }

  const activeCategoryName =
    categories.find((c) => c.slug === category || c.name.toLowerCase() === category.toLowerCase())?.name ||
    (category !== 'all' ? category.replace(/-/g, ' ') : 'All Products')

  const filterBody = (
    <div className="space-y-6 text-sm">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-semibold text-[var(--color-text-primary)]">
          <Filter className="h-4 w-4" /> Filters
        </h2>
        <button
          type="button"
          onClick={clearAll}
          className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
        >
          Clear all
        </button>
      </div>

      {/* Category */}
      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
          Category
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => updateParam('category', 'all')}
            className={`block w-full rounded-md px-2 py-1.5 text-left text-xs font-medium ${
              category === 'all' ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary)]' : 'hover:bg-[var(--color-bg-subtle)]'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateParam('category', cat.slug)}
              className={`block w-full rounded-md px-2 py-1.5 text-left text-xs font-medium ${
                category === cat.slug ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary)]' : 'hover:bg-[var(--color-bg-subtle)]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
          Price Range (₹)
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="h-9 rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] px-2.5 text-xs"
          />
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="h-9 rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] px-2.5 text-xs"
          />
        </div>
      </div>

      {/* Brand */}
      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
          Brands
        </h3>
        <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
          {POPULAR_BRANDS.map((brand) => (
            <label key={brand} className="flex cursor-pointer items-center gap-2 text-xs text-[var(--color-text-secondary)]">
              <input
                type="checkbox"
                checked={brands.includes(brand)}
                onChange={() => toggleBrand(brand)}
                className="rounded border-slate-300 text-[var(--color-primary)]"
              />
              {brand}
            </label>
          ))}
        </div>
      </div>

      {/* Rating */}
      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
          Customer Rating
        </h3>
        <div className="space-y-1.5 text-xs">
          {[4.5, 4, 3].map((r) => (
            <label key={r} className="flex cursor-pointer items-center gap-2 text-[var(--color-text-secondary)]">
              <input
                type="radio"
                name="rating"
                checked={minRating === String(r)}
                onChange={() => setMinRating(minRating === String(r) ? '' : String(r))}
              />
              {r}★ & above
            </label>
          ))}
        </div>
      </div>

      {/* Discount */}
      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
          Discount
        </h3>
        <div className="space-y-1.5 text-xs">
          {[10, 25, 40].map((d) => (
            <label key={d} className="flex cursor-pointer items-center gap-2 text-[var(--color-text-secondary)]">
              <input
                type="radio"
                name="discount"
                checked={minDiscount === String(d)}
                onChange={() => setMinDiscount(minDiscount === String(d) ? '' : String(d))}
              />
              {d}% off or more
            </label>
          ))}
        </div>
      </div>

      {/* Availability */}
      <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[var(--color-text-primary)]">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
        />
        Include In-Stock Only
      </label>
    </div>
  )

  return (
    <div className="container-page py-8">
      <PageMeta title={activeCategoryName} />

      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold capitalize text-[var(--color-text-primary)]">
            {search ? `Results for "${search}"` : activeCategoryName}
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Showing {items.length} of {meta.totalProducts} products
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            className="lg:hidden"
            leftIcon={<SlidersHorizontal className="h-4 w-4" />}
            onClick={() => setDrawerOpen(true)}
          >
            Filters
          </Button>
          <select
            aria-label="Sort products"
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="h-9 rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-text-primary)]"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="surface-card sticky top-28 p-5">{filterBody}</div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9 space-y-8">
          {error ? (
            <ErrorState
              message={error}
              onRetry={() => dispatch(fetchProducts({ search, category, page, sort }))}
            />
          ) : loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              title="No matching products found"
              description="Try loosening your price range, clearing selected brands, or searching a broader keyword."
              actionLabel="Clear all filters"
              onAction={clearAll}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
              <Pagination
                currentPage={meta.currentPage}
                totalPages={meta.totalPages}
                onPageChange={(p) => updateParam('page', String(p))}
              />
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setDrawerOpen(false)} />
          <div className="relative z-10 h-full w-80 max-w-[85vw] overflow-y-auto bg-[var(--color-surface)] p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-base font-bold">Filter Products</span>
              <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close filters">
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterBody}
            <Button className="mt-6 w-full" onClick={() => setDrawerOpen(false)}>
              Show Results
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
