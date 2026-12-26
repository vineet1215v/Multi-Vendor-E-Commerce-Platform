import axiosInstance from '@/services/api/axiosInstance'
import { shouldUseRealApi } from '@/config/env'
import { MOCK_DELAY } from '@/services/mock/mockEntities'
import { ADMIN_ANALYTICS_SERIES, CATEGORY_REVENUE_SERIES } from '@/services/mock/mockCommerce'
import { mockDb } from '@/services/mock/mockDb'

export const adminService = {
  async getDashboardStats() {
    if (shouldUseRealApi('admin')) {
      const res = await axiosInstance.get('/admin/dashboard')
      const d = res.data?.data || {}
      return {
        totalUsers: d.totalUsers || 0,
        totalCustomers: Math.max(0, (d.totalUsers || 0) - (d.totalSellers || 0)),
        totalSellers: d.totalSellers || 0,
        totalProducts: d.totalProducts || 0,
        totalOrders: d.totalOrders || 0,
        totalRevenue: d.totalRevenue || 0,
        pendingApprovals: 0,
        analyticsSeries: ADMIN_ANALYTICS_SERIES,
        categoryRevenue: CATEGORY_REVENUE_SERIES,
      }
    }
    await MOCK_DELAY(180)
    const users = mockDb.getUsers()
    const sellers = mockDb.getSellers()
    const products = mockDb.getProducts()
    const orders = mockDb.getOrders()
    return {
      totalUsers: users.length + 14812,
      totalCustomers: users.filter((u) => u.role === 'customer').length + 14730,
      totalSellers: sellers.length + 74,
      totalProducts: products.length + 1842,
      totalOrders: orders.length + 17210,
      totalRevenue: 26580000,
      pendingApprovals: sellers.filter((s) => s.status === 'pending').length,
      analyticsSeries: ADMIN_ANALYTICS_SERIES,
      categoryRevenue: CATEGORY_REVENUE_SERIES,
    }
  },

  async getUsers() {
    if (shouldUseRealApi('admin')) {
      const res = await axiosInstance.get('/admin/users')
      return res.data?.data || []
    }
    await MOCK_DELAY(140)
    return mockDb.getUsers()
  },

  async toggleUserStatus(userId) {
    await MOCK_DELAY(180)
    const users = mockDb.getUsers().map((u) =>
      u._id === userId
        ? { ...u, status: u.status === 'active' ? 'inactive' : 'active' }
        : u
    )
    mockDb.saveUsers(users)
    return users.find((u) => u._id === userId)
  },

  async getSellers() {
    await MOCK_DELAY(140)
    return mockDb.getSellers()
  },

  async updateSellerStatus(sellerId, status) {
    await MOCK_DELAY(200)
    const sellers = mockDb.getSellers().map((s) =>
      s._id === sellerId
        ? { ...s, status, verified: status === 'approved' ? true : s.verified }
        : s
    )
    mockDb.saveSellers(sellers)
    return sellers.find((s) => s._id === sellerId)
  },

  async getCategories() {
    await MOCK_DELAY(100)
    return mockDb.getCategories()
  },

  async saveCategory(category) {
    await MOCK_DELAY(200)
    const list = mockDb.getCategories()
    const slug = category.slug || category.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    if (category.id) {
      const updated = list.map((c) => (c.id === category.id ? { ...c, ...category, slug } : c))
      mockDb.saveCategories(updated)
      return updated
    }
    const created = [
      {
        id: `cat-${Date.now()}`,
        name: category.name,
        slug,
        parent: category.parent || null,
        itemCount: 0,
        description: category.description || '',
        image:
          category.image ||
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
      },
      ...list,
    ]
    mockDb.saveCategories(created)
    return created
  },

  async deleteCategory(id) {
    await MOCK_DELAY(160)
    const updated = mockDb.getCategories().filter((c) => c.id !== id)
    mockDb.saveCategories(updated)
    return updated
  },

  async getPayments() {
    await MOCK_DELAY(140)
    return mockDb.getPayments()
  },

  async updatePaymentStatus(id, status) {
    await MOCK_DELAY(180)
    const updated = mockDb.getPayments().map((p) => (p.id === id ? { ...p, status } : p))
    mockDb.savePayments(updated)
    return updated.find((p) => p.id === id)
  },

  async syncExternalProducts(limit = 60) {
    const res = await axiosInstance.post('/admin/products/sync-external', { limit })
    return res.data
  },
}
