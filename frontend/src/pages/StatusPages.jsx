import { Link } from 'react-router-dom'
import { Compass, Lock, ServerCrash } from 'lucide-react'
import { PageMeta } from '@/components/common/CommonComponents'

function StatusLayout({ code, title, description, icon: Icon, primaryTo = '/', primaryLabel = 'Back to Home' }) {
  return (
    <div className="container-page flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
      <PageMeta title={title} />
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
        <Icon className="h-7 w-7" />
      </div>
      <p className="text-sm font-bold uppercase tracking-widest text-[var(--color-primary)]">
        Error {code}
      </p>
      <h1 className="mt-2 text-3xl font-bold text-[var(--color-text-primary)]">{title}</h1>
      <p className="mt-2 max-w-md text-sm text-[var(--color-text-secondary)]">{description}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          to={primaryTo}
          className="inline-flex h-10 items-center rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)]"
        >
          {primaryLabel}
        </Link>
        <Link
          to="/products"
          className="inline-flex h-10 items-center rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-5 text-sm font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)]"
        >
          Browse Products
        </Link>
      </div>
    </div>
  )
}

export function NotFoundPage() {
  return (
    <StatusLayout
      code="404"
      title="Page not found"
      description="The page you requested does not exist or may have moved."
      icon={Compass}
    />
  )
}

export function UnauthorizedPage() {
  return (
    <StatusLayout
      code="403"
      title="Access restricted"
      description="Your current account role does not have permission to view this portal. Sign in with an authorized account to continue."
      icon={Lock}
      primaryTo="/login"
      primaryLabel="Switch Account"
    />
  )
}

export function ServerErrorPage() {
  return (
    <StatusLayout
      code="500"
      title="Temporary server error"
      description="We encountered an unexpected error while processing your request. Please try again shortly."
      icon={ServerCrash}
    />
  )
}
