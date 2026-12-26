import axiosInstance from '@/services/api/axiosInstance'
import { shouldUseRealApi } from '@/config/env'
import { MOCK_DELAY } from '@/services/mock/mockEntities'
import { mockDb } from '@/services/mock/mockDb'

export const orderService = {
  async createOrder({ customer, items, shippingAddress, paymentMethod, paymentStatus, totals }) {
    if (shouldUseRealApi('orders')) {
      // Backend strictly derives customerId from the verified JWT (never send client customerId)
      const payload = {
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      }
      const res = await axiosInstance.post('/orders', payload)
      return res.data?.data
    }

    await MOCK_DELAY(380)
    const orders = mockDb.getOrders()
    const orderId = `ORD-2026-${Math.floor(8500 + Math.random() * 1400)}`
    const sellerName = items[0]?.sellerName || 'Bazaara Marketplace'
    const newOrder = {
      _id: orderId,
      customer: {
        _id: customer?._id || 'guest',
        name: shippingAddress?.fullName || customer?.name || 'Customer',
        email: customer?.email || 'customer@example.in',
      },
      sellerId: items[0]?.sellerId || '660000000000000000000101',
      sellerName,
      items: items.map((item) => ({
        product: item.productId,
        productName: item.name,
        quantity: item.quantity,
        priceAtPurchase: item.price,
        variant: [item.color, item.size].filter(Boolean).join(' / ') || undefined,
        image: item.image,
      })),
      totalAmount: totals.total,
      shippingFee: totals.shipping,
      discount: totals.discount,
      status: paymentStatus === 'failed' || paymentStatus === 'cancelled' ? 'cancelled' : 'confirmed',
      paymentStatus: paymentStatus || 'pending',
      paymentMethod,
      shippingAddress,
      trackingNumber: `BZ-IND-${Math.floor(1000000 + Math.random() * 8999999)}`,
      estimatedDelivery: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
    }

    mockDb.saveOrders([newOrder, ...orders])

    // Record mock payment entry
    const payments = mockDb.getPayments()
    mockDb.savePayments([
      {
        id: `PAY-${Math.floor(91000 + Math.random() * 8999)}`,
        orderId,
        customer: newOrder.customer.name,
        method: paymentMethod,
        amount: totals.total,
        status: paymentStatus,
        createdAt: new Date().toISOString(),
      },
      ...payments,
    ])

    // Decrement local mock stock safely
    const products = mockDb.getProducts()
    const updatedProducts = products.map((p) => {
      const bought = items.find((i) => i.productId === p._id)
      if (!bought) return p
      return { ...p, stock: Math.max(0, (p.stock || 0) - bought.quantity) }
    })
    mockDb.saveProducts(updatedProducts)

    return newOrder
  },

  async getOrders(user = null) {
    if (shouldUseRealApi('orders')) {
      const res = await axiosInstance.get('/orders')
      return res.data?.data || []
    }
    await MOCK_DELAY(180)
    const all = mockDb.getOrders()
    if (!user || user.role === 'admin') return all
    if (user.role === 'seller') return all
    return all.filter(
      (o) =>
        o.customer?._id === user._id ||
        o.customer?.email?.toLowerCase() === user.email?.toLowerCase()
    )
  },

  async getOrderById(orderId) {
    if (shouldUseRealApi('orders')) {
      const res = await axiosInstance.get(`/orders/${orderId}`)
      return res.data?.data
    }
    await MOCK_DELAY(140)
    const order = mockDb.getOrders().find((o) => o._id === orderId)
    if (!order) throw { status: 404, message: 'Order not found.' }
    return order
  },

  async updateOrderStatus(orderId, status) {
    await MOCK_DELAY(220)
    const orders = mockDb.getOrders()
    const updated = orders.map((o) => (o._id === orderId ? { ...o, status } : o))
    mockDb.saveOrders(updated)
    return updated.find((o) => o._id === orderId)
  },
}
