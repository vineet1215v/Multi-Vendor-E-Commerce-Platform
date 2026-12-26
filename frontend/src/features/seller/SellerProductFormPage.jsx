import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, ArrowUp, ImagePlus, Star, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { sellerService } from './sellerService'
import { productService } from '@/features/products/productService'
import { PRODUCT_SIZES } from '@/constants/marketplace'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { PageMeta } from '@/components/common/CommonComponents'

const productSchema = z
  .object({
    name: z.string().trim().min(2, 'Minimum 2 characters').max(100),
    description: z.string().trim().min(10, 'Provide a helpful description').max(2000),
    category: z.string().min(2, 'Category is required'),
    brand: z.string().trim().optional(),
    sku: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{3}-[0-9]{4}$/, 'SKU must match format ABC-1234'),
    price: z.coerce.number().positive('Price must be greater than 0'),
    discountedPrice: z.coerce.number().nonnegative().optional(),
    stock: z.coerce.number().int('Integer required').min(0, 'Cannot be negative'),
    status: z.enum(['active', 'draft', 'archived']),
    colorsText: z.string().optional(),
    length: z.coerce.number().min(0).optional(),
    width: z.coerce.number().min(0).optional(),
    height: z.coerce.number().min(0).optional(),
  })
  .refine(
    (d) => !d.discountedPrice || d.discountedPrice < d.price,
    { message: 'Discounted price must be less than regular price', path: ['discountedPrice'] }
  )

const CATEGORIES = ['Electronics', 'Fashion', 'Home & Kitchen', 'Footwear', 'Beauty & Care', 'Watches', 'Bags & Travel', 'Sports & Fitness']

export function SellerProductFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const user = useSelector((state) => state.auth.user)
  const [selectedSizes, setSelectedSizes] = useState([])
  const [images, setImages] = useState([])
  const [saving, setSaving] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      description: '',
      category: 'Electronics',
      brand: '',
      sku: 'NEW-1001',
      price: 1999,
      discountedPrice: '',
      stock: 10,
      status: 'active',
      colorsText: '',
      length: 0,
      width: 0,
      height: 0,
    },
  })

  useEffect(() => {
    if (!isEdit) return
    productService.getProductById(id).then((p) => {
      reset({
        name: p.name,
        description: p.description,
        category: p.category,
        brand: p.brand || '',
        sku: p.sku,
        price: p.price,
        discountedPrice: p.discountedPrice || '',
        stock: p.stock,
        status: p.status || 'active',
        colorsText: (p.colors || []).join(', '),
        length: p.dimensions?.length || 0,
        width: p.dimensions?.width || 0,
        height: p.dimensions?.height || 0,
      })
      setSelectedSizes(p.sizes || [])
      setImages(p.images || [])
    })
  }, [id, isEdit, reset])

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files || [])
    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} is not a valid image file.`)
        continue
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} exceeds 5MB limit.`)
        continue
      }
      const previewUrl = URL.createObjectURL(file)
      setImages((prev) => [...prev, previewUrl])
    }
    e.target.value = ''
  }

  const promotePrimary = (idx) => {
    setImages((prev) => {
      const next = [...prev]
      const [chosen] = next.splice(idx, 1)
      return [chosen, ...next]
    })
  }

  const onSubmit = async (values) => {
    setSaving(true)
    const payload = {
      name: values.name,
      description: values.description,
      category: values.category,
      brand: values.brand,
      sku: values.sku,
      price: Number(values.price),
      discountedPrice: values.discountedPrice ? Number(values.discountedPrice) : undefined,
      stock: Number(values.stock),
      status: values.status,
      colors: values.colorsText ? values.colorsText.split(',').map((s) => s.trim()).filter(Boolean) : [],
      sizes: selectedSizes,
      dimensions: { length: Number(values.length) || 0, width: Number(values.width) || 0, height: Number(values.height) || 0 },
      images,
    }

    try {
      if (isEdit) {
        await sellerService.updateProduct(id, payload)
        toast.success('Product updated')
      } else {
        await sellerService.createProduct(payload, user)
        toast.success('Product created in mock catalog')
      }
      navigate('/seller/products')
    } catch (err) {
      toast.error(err?.message || 'Unable to save product')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-4xl space-y-5">
      <PageMeta title={isEdit ? 'Edit Product' : 'Add Product'} />
      <button
        type="button"
        onClick={() => navigate('/seller/products')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Products
      </button>
      <h1 className="text-2xl font-bold">{isEdit ? 'Edit Product' : 'Add New Product'}</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="surface-card space-y-6 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Input label="Product Name" required error={errors.name?.message} {...register('name')} />
          </div>
          <div className="sm:col-span-2">
            <Textarea label="Description" required rows={4} error={errors.description?.message} {...register('description')} />
          </div>
          <Select label="Category" required options={CATEGORIES.map((c) => ({ value: c, label: c }))} {...register('category')} />
          <Input label="Brand" placeholder="e.g. boAt, FabIndia" {...register('brand')} />
          <Input label="SKU (ABC-1234)" required helperText="Matches backend regex ^[A-Z]{3}-[0-9]{4}$" error={errors.sku?.message} {...register('sku')} />
          <Select label="Publication Status" options={[{ value: 'active', label: 'Published' }, { value: 'draft', label: 'Draft' }, { value: 'archived', label: 'Archived' }]} {...register('status')} />
          <Input label="MRP / Price (₹)" type="number" required error={errors.price?.message} {...register('price')} />
          <Input label="Discounted Price (₹)" type="number" error={errors.discountedPrice?.message} {...register('discountedPrice')} />
          <Input label="Stock Quantity" type="number" required error={errors.stock?.message} {...register('stock')} />
          <Input label="Colors (comma-separated)" placeholder="Black, Indigo, Silver" {...register('colorsText')} />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium">Sizes (Optional)</p>
          <div className="flex flex-wrap gap-2">
            {PRODUCT_SIZES.map((sz) => {
              const active = selectedSizes.includes(sz)
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() =>
                    setSelectedSizes((prev) =>
                      active ? prev.filter((x) => x !== sz) : [...prev, sz]
                    )
                  }
                  className={`h-9 min-w-[3rem] rounded-lg border text-xs font-semibold ${
                    active ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white' : 'border-[var(--color-border-strong)] bg-white'
                  }`}
                >
                  {sz}
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Input label="Length (cm)" type="number" {...register('length')} />
          <Input label="Width (cm)" type="number" {...register('width')} />
          <Input label="Height (cm)" type="number" {...register('height')} />
        </div>

        {/* Image Upload Preview Manager */}
        <div className="space-y-3 rounded-xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold">Product Images (Local Preview Only)</p>
              <p className="text-xs text-[var(--color-text-muted)]">
                Cloudinary signed upload integration will be attached in a future backend phase.
              </p>
            </div>
            <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--color-primary-soft)] px-3 text-xs font-semibold text-[var(--color-primary)] hover:bg-indigo-100">
              <ImagePlus className="h-4 w-4" /> Select Images
              <input type="file" accept="image/*" multiple onChange={handleImageSelect} className="hidden" />
            </label>
          </div>
          {images.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {images.map((src, idx) => (
                <div key={`${src}-${idx}`} className="relative overflow-hidden rounded-xl border border-[var(--color-border)] bg-white p-1">
                  <img src={src} alt={`Preview ${idx + 1}`} className="aspect-square w-full rounded-lg object-cover" />
                  {idx === 0 && (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      <Star className="h-2.5 w-2.5 fill-current" /> Primary
                    </span>
                  )}
                  <div className="mt-1 flex items-center justify-between px-1">
                    {idx > 0 ? (
                      <button type="button" onClick={() => promotePrimary(idx)} className="text-[11px] font-semibold text-indigo-700 hover:underline flex items-center gap-0.5">
                        <ArrowUp className="h-3 w-3" /> Make primary
                      </button>
                    ) : <span className="text-[10px] text-slate-400">Cover</span>}
                    <button
                      type="button"
                      aria-label="Remove image"
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-[var(--color-border)] pt-5">
          <Button variant="secondary" onClick={() => navigate('/seller/products')}>Cancel</Button>
          <Button type="submit" loading={saving}>{isEdit ? 'Save Changes' : 'Create Product'}</Button>
        </div>
      </form>
    </div>
  )
}
