import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Edit, PlusCircle, Search, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { sellerService } from './sellerService'
import { PRODUCT_STATUS_META } from '@/constants/marketplace'
import { Badge } from '@/components/ui/DisplayPrimitives'
import { DataTable } from '@/components/ui/Feedback'
import { ConfirmDialog } from '@/components/ui/Modal'
import { PageMeta, SmartImage } from '@/components/common/CommonComponents'
import { formatCurrency } from '@/utils/formatters'

export function SellerProductsPage() {
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = () => sellerService.getProducts().then(setProducts)

  useEffect(() => {
    load()
  }, [])

  const filtered = products.filter((p) => {
    const matchText =
      !search.trim() ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku?.toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === 'all' || p.status === statusFilter
    return matchText && matchStatus
  })

  const handleDelete = async () => {
    if (!deleteTarget) return
    await sellerService.deleteProduct(deleteTarget._id)
    setDeleteTarget(null)
    toast.success('Product deleted')
    load()
  }

  const handleStatusToggle = async (product, nextStatus) => {
    await sellerService.updateProduct(product._id, { status: nextStatus })
    toast.success(`Status updated to ${nextStatus}`)
    load()
  }

  const columns = [
    {
      key: 'name',
      header: 'Product',
      render: (p) => (
        <div className="flex items-center gap-3">
          <SmartImage src={p.images?.[0]} alt={p.name} className="h-11 w-11 rounded-lg object-cover bg-slate-100 shrink-0" />
          <div className="min-w-0">
            <p className="max-w-[240px] truncate font-semibold text-[var(--color-text-primary)]">{p.name}</p>
            <p className="text-xs text-[var(--color-text-muted)]">SKU: {p.sku} • {p.category}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Price',
      render: (p) => (
        <div>
          <p className="font-semibold">{formatCurrency(p.discountedPrice || p.price)}</p>
          {p.discountedPrice && (
            <p className="text-xs text-[var(--color-text-muted)] line-through">{formatCurrency(p.price)}</p>
          )}
        </div>
      ),
    },
    {
      key: 'stock',
      header: 'Stock',
      render: (p) => (
        <Badge variant={p.stock === 0 ? 'danger' : p.stock <= 10 ? 'warning' : 'success'}>
          {p.stock} units
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (p) => (
        <select
          aria-label="Product status"
          value={p.status || 'active'}
          onChange={(e) => handleStatusToggle(p, e.target.value)}
          className="h-8 rounded-md border border-[var(--color-border-strong)] bg-white px-2 text-xs font-medium"
        >
          {Object.entries(PRODUCT_STATUS_META)
            .slice(0, 3)
            .map(([key, meta]) => (
              <option key={key} value={key}>{meta.label}</option>
            ))}
        </select>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (p) => (
        <div className="flex items-center gap-1.5">
          <Link
            to={`/seller/products/${p._id}/edit`}
            aria-label="Edit product"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-bg-subtle)]"
          >
            <Edit className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            aria-label="Delete product"
            onClick={() => setDeleteTarget(p)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageMeta title="Seller Products" />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Products ({filtered.length})</h1>
          <p className="text-sm text-[var(--color-text-secondary)]">Create, edit, publish, draft or archive your listings.</p>
        </div>
        <Link
          to="/seller/products/new"
          className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 text-sm font-semibold text-white"
        >
          <PlusCircle className="h-4 w-4" /> Add Product
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[var(--color-text-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or SKU..."
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-white pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-white px-3 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="active">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <DataTable columns={columns} data={filtered} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete product?"
        description={`Are you sure you want to remove "${deleteTarget?.name}" from the catalog?`}
        confirmLabel="Delete"
      />
    </div>
  )
}
