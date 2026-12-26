import { Component } from 'react'
import { Link } from 'react-router-dom'
import { Minus, Plus, Star, ShoppingBag, AlertTriangle } from 'lucide-react'
import { formatCurrency, getDiscountPercent, getEffectivePrice } from '@/utils/formatters'
import { cn } from '@/utils/cn'

export function Logo({ className, light = false, size = 'md' }) {
  return (
    <Link
      to="/"
      className={cn('inline-flex items-center gap-2 shrink-0 select-none', className)}
    >
      <span
        className={cn(
          'flex items-center justify-center rounded-[var(--radius-md)] shadow-xs',
          size === 'sm' ? 'h-8 w-8' : 'h-9 w-9',
          light
            ? 'bg-white text-[var(--color-primary-800)]'
            : 'bg-[var(--color-primary)] text-white'
        )}
      >
        <ShoppingBag className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} />
      </span>
      <span
        className={cn(
          'font-bold tracking-tight',
          size === 'sm' ? 'text-lg' : 'text-xl',
          light ? 'text-white' : 'text-[var(--color-text-primary)]'
        )}
        style={{ fontFamily: 'var(--font-display)' }}
      >
        Bazaara
      </span>
    </Link>
  )
}

export function PageMeta({ title, description }) {
  const fullTitle = title ? `${title} | Bazaara` : 'Bazaara — Multi-Vendor Marketplace'
  return (
    <>
      <title>{fullTitle}</title>
      {description && <meta name="description" content={description} />}
    </>
  )
}

export function RatingStars({ rating = 0, count, size = 'sm', className }) {
  const iconClass = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5'
  const rounded = Math.round(Number(rating) * 2) / 2
  return (
    <div className={cn('inline-flex items-center gap-1', className)}>
      <div className="flex items-center" aria-label={`Rated ${rating} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={cn(
              iconClass,
              star <= Math.floor(rounded)
                ? 'fill-amber-400 text-amber-400'
                : 'fill-slate-100 text-slate-300'
            )}
          />
        ))}
      </div>
      <span className="text-xs font-semibold text-[var(--color-text-primary)]">
        {Number(rating || 0).toFixed(1)}
      </span>
      {typeof count === 'number' && (
        <span className="text-xs text-[var(--color-text-muted)]">({count.toLocaleString('en-IN')})</span>
      )}
    </div>
  )
}

export function PriceDisplay({ product, price, mrp, size = 'md', className }) {
  const finalPrice = product ? getEffectivePrice(product) : price
  const originalPrice = product ? product.price : mrp
  const discount = getDiscountPercent(originalPrice, finalPrice)

  return (
    <div className={cn('flex flex-wrap items-baseline gap-2', className)}>
      <span
        className={cn(
          'font-bold text-[var(--color-text-primary)]',
          size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-sm' : 'text-base'
        )}
      >
        {formatCurrency(finalPrice)}
      </span>
      {discount > 0 && (
        <>
          <span
            className={cn(
              'text-[var(--color-text-muted)] line-through',
              size === 'lg' ? 'text-base' : 'text-xs'
            )}
          >
            {formatCurrency(originalPrice)}
          </span>
          <span
            className={cn(
              'font-semibold text-[var(--color-accent)]',
              size === 'lg' ? 'text-sm' : 'text-xs'
            )}
          >
            {discount}% off
          </span>
        </>
      )}
    </div>
  )
}

export function QuantitySelector({ value, onChange, max = 99, min = 1, size = 'md' }) {
  return (
    <div className="inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface)]">
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className={cn(
          'flex items-center justify-center text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)] disabled:opacity-40',
          size === 'sm' ? 'h-8 w-8' : 'h-9 w-9'
        )}
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span
        className={cn(
          'min-w-[2.25rem] text-center font-semibold text-[var(--color-text-primary)]',
          size === 'sm' ? 'text-xs' : 'text-sm'
        )}
      >
        {value}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className={cn(
          'flex items-center justify-center text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)] disabled:opacity-40',
          size === 'sm' ? 'h-8 w-8' : 'h-9 w-9'
        )}
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}

export function SmartImage({ src, alt, className }) {
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={(e) => {
        e.currentTarget.onerror = null
        e.currentTarget.src =
          'data:image/svg+xml;charset=UTF-8,' +
          encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#eef2ff"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#4338ca" font-family="sans-serif" font-size="16" font-weight="600">Bazaara</text></svg>`
          )
      }}
      className={className}
    />
  )
}

export function StatCard({ title, value, subtitle, icon: Icon, trend, tone = 'primary' }) {
  const tones = {
    primary: 'bg-indigo-50 text-indigo-700',
    accent: 'bg-emerald-50 text-emerald-700',
    warning: 'bg-amber-50 text-amber-700',
    info: 'bg-blue-50 text-blue-700',
    danger: 'bg-red-50 text-red-700',
  }
  return (
    <div className="surface-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold text-[var(--color-text-primary)]">{value}</p>
        </div>
        {Icon && (
          <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl', tones[tone])}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {(subtitle || trend) && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {trend && (
            <span className="font-semibold text-[var(--color-accent)]">{trend}</span>
          )}
          {subtitle && <span className="text-[var(--color-text-muted)]">{subtitle}</span>}
        </div>
      )}
    </div>
  )
}

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold text-[var(--color-text-primary)]">
            Something went wrong
          </h2>
          <p className="mt-2 max-w-md text-sm text-[var(--color-text-secondary)]">
            An unexpected rendering error occurred. Refreshing the page usually resolves this.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 h-10 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 text-sm font-medium text-white hover:bg-[var(--color-primary-hover)]"
          >
            Reload Application
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
