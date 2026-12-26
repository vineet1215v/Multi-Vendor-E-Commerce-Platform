import axiosInstance from '@/services/api/axiosInstance'
import { shouldUseRealApi } from '@/config/env'
import { MOCK_DELAY, POPULAR_BRANDS } from '@/services/mock/mockEntities'
import { mockDb } from '@/services/mock/mockDb'
import { getDiscountPercent, getEffectivePrice } from '@/utils/formatters'

function applyClientFilters(items, params = {}) {
  let list = [...items].filter((p) => p.isActive !== false && p.status !== 'archived')

  if (params.search?.trim()) {
    const q = params.search.trim().toLowerCase()
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    )
  }

  if (params.category?.trim() && params.category !== 'all') {
    const cat = params.category.trim().toLowerCase()
    list = list.filter(
      (p) =>
        p.category.toLowerCase() === cat ||
        (p.categorySlug || '').toLowerCase() === cat
    )
  }

  if (params.brands?.length) {
    const set = new Set(params.brands.map((b) => b.toLowerCase()))
    list = list.filter((p) => set.has((p.brand || '').toLowerCase()))
  }

  if (params.minPrice !== '' && params.minPrice !== undefined && params.minPrice !== null) {
    const min = Number(params.minPrice)
    if (Number.isFinite(min)) list = list.filter((p) => getEffectivePrice(p) >= min)
  }

  if (params.maxPrice !== '' && params.maxPrice !== undefined && params.maxPrice !== null) {
    const max = Number(params.maxPrice)
    if (Number.isFinite(max)) list = list.filter((p) => getEffectivePrice(p) <= max)
  }

  if (params.minRating) {
    const r = Number(params.minRating)
    list = list.filter((p) => (p.rating || 0) >= r)
  }

  if (params.inStockOnly) {
    list = list.filter((p) => (p.stock || 0) > 0)
  }

  if (params.minDiscount) {
    const d = Number(params.minDiscount)
    list = list.filter((p) => getDiscountPercent(p.price, p.discountedPrice) >= d)
  }

  switch (params.sort) {
    case 'price_asc':
      list.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b))
      break
    case 'price_desc':
      list.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a))
      break
    case 'newest':
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      break
    case 'rating_desc':
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0))
      break
    case 'popular':
      list.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0))
      break
    default:
      break
  }

  return list
}

const CATEGORY_SLUG_TO_NAME = {
  'home-kitchen': 'Home & Kitchen',
  'beauty-care': 'Beauty & Care',
  'bags-travel': 'Bags & Travel',
  'sports-fitness': 'Sports & Fitness',
  electronics: 'Electronics',
  fashion: 'Fashion',
  footwear: 'Footwear',
  watches: 'Watches',
}

export const productService = {
  async getProducts(params = {}) {
    if (shouldUseRealApi('products')) {
      const apiParams = {
        page: params.page || 1,
        limit: params.limit || 12,
      }
      if (params.search?.trim()) apiParams.search = params.search.trim()
      if (params.category && params.category !== 'all') {
        apiParams.category =
          CATEGORY_SLUG_TO_NAME[params.category.toLowerCase()] || params.category
      }
      if (params.minPrice !== '' && params.minPrice !== undefined && params.minPrice !== null) {
        apiParams.minPrice = String(params.minPrice)
      }
      if (params.maxPrice !== '' && params.maxPrice !== undefined && params.maxPrice !== null) {
        apiParams.maxPrice = String(params.maxPrice)
      }
      if (['price_asc', 'price_desc', 'newest'].includes(params.sort)) apiParams.sort = params.sort

      const res = await axiosInstance.get('/products', {
        params: apiParams,
        withCredentials: false,
      })
      return {
        data: res.data?.data || [],
        meta: res.data?.meta || {
          totalProducts: (res.data?.data || []).length,
          currentPage: apiParams.page,
          totalPages: 1,
          limit: apiParams.limit,
        },
      }
    }

    await MOCK_DELAY(180)
    const filtered = applyClientFilters(mockDb.getProducts(), params)
    const page = Number(params.page) || 1
    const limit = Number(params.limit) || 12
    const totalProducts = filtered.length
    const totalPages = Math.max(1, Math.ceil(totalProducts / limit))
    const safePage = Math.min(page, totalPages)
    const start = (safePage - 1) * limit
    const paginated = filtered.slice(start, start + limit)

    return {
      data: paginated,
      meta: { totalProducts, currentPage: safePage, totalPages, limit },
    }
  },

  async getAllForHome() {
    if (shouldUseRealApi('products')) {
      const res = await axiosInstance.get('/products', {
        params: { page: 1, limit: 24 },
        withCredentials: false,
      })
      return res.data?.data || []
    }
    await MOCK_DELAY(120)
    return mockDb.getProducts().filter((p) => p.isActive !== false && p.status === 'active')
  },

  async getProductById(id) {
    if (shouldUseRealApi('products')) {
      const res = await axiosInstance.get(`/products/${id}`, { withCredentials: false })
      return res.data?.data
    }
    await MOCK_DELAY(140)
    const found = mockDb.getProducts().find((p) => p._id === id)
    if (!found) throw { status: 404, message: 'Product not found.' }
    return found
  },

  async getCategories() {
    if (shouldUseRealApi('categories')) {
      const res = await axiosInstance.get('/categories', { withCredentials: false })
      return res.data?.data || []
    }
    await MOCK_DELAY(100)
    return mockDb.getCategories()
  },

  getBrands() {
    return POPULAR_BRANDS
  },

  async getReviews(productId) {
    if (shouldUseRealApi('reviews')) {
      const res = await axiosInstance.get(`/reviews/product/${productId}`, { withCredentials: false })
      return (res.data?.data || []).map((r) => ({
        id: r._id,
        productId: r.product,
        userName: r.customer?.name || 'Verified Buyer',
        rating: r.rating,
        title: r.title,
        comment: r.comment,
        verified: r.isVerifiedPurchase,
        createdAt: r.createdAt,
      }))
    }
    await MOCK_DELAY(100)
    return mockDb.getReviews().filter((r) => r.productId === productId)
  },

  async addReview({ productId, userName, rating, title, comment }) {
    if (shouldUseRealApi('reviews')) {
      const res = await axiosInstance.post('/reviews', {
        productId,
        rating: Number(rating),
        title: title.trim(),
        comment: comment.trim(),
      })
      const r = res.data?.data
      return {
        id: r._id,
        productId: r.product,
        userName: userName || 'Customer',
        rating: r.rating,
        title: r.title,
        comment: r.comment,
        verified: r.isVerifiedPurchase,
        createdAt: r.createdAt,
      }
    }
    await MOCK_DELAY(220)
    const reviews = mockDb.getReviews()
    const newReview = {
      id: `rev-${Date.now()}`,
      productId,
      userName: userName || 'Verified Buyer',
      rating: Number(rating),
      title: title.trim(),
      comment: comment.trim(),
      verified: true,
      helpful: 0,
      createdAt: new Date().toISOString(),
    }
    mockDb.saveReviews([newReview, ...reviews])
    return newReview
  },
}
