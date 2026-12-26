import {
  MOCK_USERS,
  MOCK_SELLERS,
  MOCK_CATEGORIES,
} from './mockEntities'
import { MOCK_PRODUCTS } from './mockProducts'
import {
  MOCK_REVIEWS,
  MOCK_ADDRESSES,
  MOCK_ORDERS,
  MOCK_PAYMENTS,
} from './mockCommerce'
import { safeStorageGet, safeStorageSet } from '@/utils/formatters'

const KEYS = {
  products: 'bazaara_mock_products_v1',
  orders: 'bazaara_mock_orders_v1',
  reviews: 'bazaara_mock_reviews_v1',
  addresses: 'bazaara_mock_addresses_v1',
  sellers: 'bazaara_mock_sellers_v1',
  users: 'bazaara_mock_users_v1',
  categories: 'bazaara_mock_categories_v1',
  payments: 'bazaara_mock_payments_v1',
  inventoryLogs: 'bazaara_mock_inventory_logs_v1',
}

const DEFAULT_LOGS = [
  {
    id: 'log-1',
    productName: 'boAt Nirvana 751 ANC Wireless Headphones',
    sku: 'BOT-7510',
    change: '+20',
    reason: 'Warehouse restock',
    date: '2026-12-20T10:30:00.000Z',
  },
  {
    id: 'log-2',
    productName: 'Borosil Hydra Insulated Stainless Bottle (1L)',
    sku: 'BOR-1009',
    change: '-6',
    reason: 'Fulfilled customer orders',
    date: '2026-12-24T15:10:00.000Z',
  },
]

function load(key, seed) {
  const stored = safeStorageGet(key, null)
  if (Array.isArray(stored) && stored.length > 0) return stored
  return structuredClone(seed)
}

export const mockDb = {
  getProducts: () => load(KEYS.products, MOCK_PRODUCTS),
  saveProducts: (items) => safeStorageSet(KEYS.products, items),

  getOrders: () => load(KEYS.orders, MOCK_ORDERS),
  saveOrders: (items) => safeStorageSet(KEYS.orders, items),

  getReviews: () => load(KEYS.reviews, MOCK_REVIEWS),
  saveReviews: (items) => safeStorageSet(KEYS.reviews, items),

  getAddresses: () => load(KEYS.addresses, MOCK_ADDRESSES),
  saveAddresses: (items) => safeStorageSet(KEYS.addresses, items),

  getSellers: () => load(KEYS.sellers, MOCK_SELLERS),
  saveSellers: (items) => safeStorageSet(KEYS.sellers, items),

  getUsers: () => load(KEYS.users, MOCK_USERS),
  saveUsers: (items) => safeStorageSet(KEYS.users, items),

  getCategories: () => load(KEYS.categories, MOCK_CATEGORIES),
  saveCategories: (items) => safeStorageSet(KEYS.categories, items),

  getPayments: () => load(KEYS.payments, MOCK_PAYMENTS),
  savePayments: (items) => safeStorageSet(KEYS.payments, items),

  getInventoryLogs: () => load(KEYS.inventoryLogs, DEFAULT_LOGS),
  saveInventoryLogs: (items) => safeStorageSet(KEYS.inventoryLogs, items),
}
