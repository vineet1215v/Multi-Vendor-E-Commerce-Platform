import { forwardRef, useId } from 'react'
import { cn } from '@/utils/cn'

export const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    leftIcon,
    rightElement,
    className,
    containerClassName,
    id,
    required,
    ...props
  },
  ref
) {
  const autoId = useId()
  const inputId = id || autoId

  return (
    <div className={cn('w-full', containerClassName)}>
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-sm font-medium text-[var(--color-text-primary)]"
        >
          {label}
          {required && <span className="ml-0.5 text-[var(--color-danger)]">*</span>}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3 text-[var(--color-text-muted)]">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          className={cn(
            'h-10 w-full rounded-[var(--radius-md)] border bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] transition-colors focus:border-[var(--color-primary-500)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:bg-[var(--color-bg-subtle)] disabled:opacity-70',
            error
              ? 'border-[var(--color-danger)] focus:border-[var(--color-danger)] focus:ring-red-500/15'
              : 'border-[var(--color-border-strong)]',
            leftIcon && 'pl-9',
            rightElement && 'pr-10',
            className
          )}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-2.5 flex items-center">{rightElement}</div>
        )}
      </div>
      {error ? (
        <p className="mt-1 text-xs font-medium text-[var(--color-danger)]">{error}</p>
      ) : helperText ? (
        <p className="mt-1 text-xs text-[var(--color-text-muted)]">{helperText}</p>
      ) : null}
    </div>
  )
})

export const Textarea = forwardRef(function Textarea(
  { label, error, helperText, className, id, required, rows = 4, ...props },
  ref
) {
  const autoId = useId()
  const inputId = id || autoId

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-sm font-medium text-[var(--color-text-primary)]"
        >
          {label}
          {required && <span className="ml-0.5 text-[var(--color-danger)]">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={cn(
          'w-full rounded-[var(--radius-md)] border bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] transition-colors focus:border-[var(--color-primary-500)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20',
          error ? 'border-[var(--color-danger)]' : 'border-[var(--color-border-strong)]',
          className
        )}
        {...props}
      />
      {error ? (
        <p className="mt-1 text-xs font-medium text-[var(--color-danger)]">{error}</p>
      ) : helperText ? (
        <p className="mt-1 text-xs text-[var(--color-text-muted)]">{helperText}</p>
      ) : null}
    </div>
  )
})

export const Select = forwardRef(function Select(
  { label, error, options = [], className, id, required, children, ...props },
  ref
) {
  const autoId = useId()
  const selectId = id || autoId

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={selectId}
          className="mb-1.5 block text-sm font-medium text-[var(--color-text-primary)]"
        >
          {label}
          {required && <span className="ml-0.5 text-[var(--color-danger)]">*</span>}
        </label>
      )}
      <select
        ref={ref}
        id={selectId}
        className={cn(
          'h-10 w-full rounded-[var(--radius-md)] border bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text-primary)] transition-colors focus:border-[var(--color-primary-500)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20',
          error ? 'border-[var(--color-danger)]' : 'border-[var(--color-border-strong)]',
          className
        )}
        {...props}
      >
        {children ||
          options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
      </select>
      {error && <p className="mt-1 text-xs font-medium text-[var(--color-danger)]">{error}</p>}
    </div>
  )
})
