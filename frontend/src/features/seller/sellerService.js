import axiosInstance from '@/services/api/axiosInstance'
import { shouldUseRealApi } from '@/config/env'
import { MOCK_DELAY } from '@/services/mock/mockEntities'
import { SELLER_REVENUE_SERIES } from '@/services/mock/mockCommerce'
import { mockDb } from '@/services/mock/mockDb'

export const sellerService = {
  async getDashboardMetrics() {
    if (shouldUseRealApi('seller')) {
      const res = await axiosInstance.get('/seller/dashboard')
      const d = res.data?.data || {}
      return {
        totalRevenue: 0,
        totalOrders: d.totalOrders || 0,
        totalProducts: d.totalProducts || 0,
        pendingOrders: 0,
        completedOrders: 0,
        lowStockProducts: d.lowStockProducts || 0,
        outOfStockProducts: d.outOfStockProducts || 0,
      }
    }
    await MOCK_DELAY(180)
    const products = mockDb.getProducts()
    const orders = mockDb.getOrders()
    const totalRevenue = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((acc, o) => acc + (o.totalAmount || 0), 0)
    return {
      totalRevenue: totalRevenue + 741600,
      totalOrders: orders.length + 502,
      totalProducts: products.length,
      pendingOrders: orders.filter((o) => o.status === 'pending').length,
      completedOrders: orders.filter((o) => o.status === 'delivered').length + 468,
      lowStockProducts: products.filter((p) => p.stock > 0 && p.stock <= 10).length,
      outOfStockProducts: products.filter((p) => p.stock === 0).length,
    }
  },

  async getRevenueSeries(range = '7d') {
    await MOCK_DELAY(120)
    return SELLER_REVENUE_SERIES[range] || SELLER_REVENUE_SERIES['7d']
  },

  async getProducts() {
    if (shouldUseRealApi('seller')) {
      const res = await axiosInstance.get('/seller/products')
      return res.data?.data || []
    }
    await MOCK_DELAY(150)
    return mockDb.getProducts()
  },

  async createProduct(payload, sellerUser) {
    if (shouldUseRealApi('seller')) {
      const res = await axiosInstance.post('/products', {
        name: payload.name,
        description: payload.description,
        price: payload.price,
        discountedPrice: payload.discountedPrice,
        category: payload.category,
        stock: payload.stock,
        sku: payload.sku,
        brand: payload.brand,
        colors: payload.colors,
        sizes: payload.sizes,
        dimensions: payload.dimensions,
        seller: sellerUser._id,
      })
      return res.data?.data
    }
    await MOCK_DELAY(280)
    const products = mockDb.getProducts()
    const slug = payload.category.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const newProduct = {
      _id: `6610${String(Date.now()).slice(-20).padStart(20, '0')}`,
      ...payload,
      categorySlug: slug,
      rating: 0,
      reviewCount: 0,
      soldCount: 0,
      isActive: payload.status === 'active',
      seller: {
        _id: sellerUser?._id || '660000000000000000000101',
        name: sellerUser?.storeName || sellerUser?.name || 'CraftNest Studio',
        email: sellerUser?.email || 'seller@craftnest.in',
        rating: 4.8,
      },
      images: payload.images?.length
        ? payload.images
        : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80'],
      createdAt: new Date().toISOString(),
    }
    mockDb.saveProducts([newProduct, ...products])
    return newProduct
  },

  async updateProduct(id, payload) {
    await MOCK_DELAY(260)
    const products = mockDb.getProducts()
    const updated = products.map((p) => {
      if (p._id !== id) return p
      const nextStatus = payload.status || p.status
      return {
        ...p,
        ...payload,
        status: nextStatus,
        isActive: nextStatus === 'active',
      }
    })
    mockDb.saveProducts(updated)
    return updated.find((p) => p._id === id)
  },

  async deleteProduct(id) {
    await MOCK_DELAY(200)
    const products = mockDb.getProducts().filter((p) => p._id !== id)
    mockDb.saveProducts(products)
    return true
  },

  async adjustStock(id, newStock, reason = 'Manual adjustment') {
    await MOCK_DELAY(180)
    const products = mockDb.getProducts()
    const target = products.find((p) => p._id === id)
    if (!target) throw { status: 404, message: 'Product not found' }
    const delta = Number(newStock) - (target.stock || 0)
    const updated = products.map((p) =>
      p._id === id ? { ...p, stock: Math.max(0, Number(newStock)) } : p
    )
    mockDb.saveProducts(updated)
    const logs = mockDb.getInventoryLogs()
    mockDb.saveInventoryLogs([
      {
        id: `log-${Date.now()}`,
        productName: target.name,
        sku: target.sku,
        change: delta >= 0 ? `+${delta}` : String(delta),
        reason,
        date: new Date().toISOString(),
      },
      ...logs,
    ])
    return updated.find((p) => p._id === id)
  },

  async getInventoryLogs() {
    await MOCK_DELAY(100)
    return mockDb.getInventoryLogs()
  },

  async getReviews() {
    await MOCK_DELAY(120)
    return mockDb.getReviews()
  },
}
