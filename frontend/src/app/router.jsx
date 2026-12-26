import { createBrowserRouter, Navigate } from 'react-router-dom'
import { MainLayout } from '@/layouts/MainLayout'
import { AuthLayout } from '@/layouts/AuthLayout'
import { SellerLayout } from '@/layouts/SellerLayout'
import { AdminLayout } from '@/layouts/AdminLayout'
import { ProtectedRoute, RoleBasedRoute } from '@/routes/RouteGuards'

import { HomePage } from '@/pages/HomePage'
import { NotFoundPage, ServerErrorPage, UnauthorizedPage } from '@/pages/StatusPages'

import { LoginPage } from '@/features/auth/LoginPage'
import { RegisterPage } from '@/features/auth/RegisterPage'
import {
  ForgotPasswordPage,
  ResetPasswordPage,
  VerifyEmailPage,
  VerifyOtpPage,
} from '@/features/auth/PasswordAndVerifyPages'

import { ProductListingPage } from '@/features/products/ProductListingPage'
import { ProductDetailPage } from '@/features/products/ProductDetailPage'
import { CartPage } from '@/features/cart/CartPage'
import { WishlistPage } from '@/features/wishlist/WishlistPage'
import { CheckoutPage, CheckoutSuccessPage } from '@/features/checkout/CheckoutPage'
import { OrderDetailPage, OrdersPage } from '@/features/orders/OrdersPages'
import { AccountPage } from '@/features/account/AccountPage'

import { SellerDashboardPage } from '@/features/seller/SellerDashboardPage'
import { SellerProductsPage } from '@/features/seller/SellerProductsPage'
import { SellerProductFormPage } from '@/features/seller/SellerProductFormPage'
import {
  SellerAnalyticsPage,
  SellerInventoryPage,
  SellerOrdersPage,
  SellerProfileSettingsPage,
  SellerReviewsPage,
} from '@/features/seller/SellerSubPages'

import { AdminDashboardPage } from '@/features/admin/AdminDashboardPage'
import {
  AdminAnalyticsPage,
  AdminCategoriesPage,
  AdminOrdersPage,
  AdminPaymentsPage,
  AdminProductsPage,
  AdminSellersPage,
  AdminSettingsPage,
  AdminUsersPage,
} from '@/features/admin/AdminManagementPages'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    errorElement: <ServerErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'products', element: <ProductListingPage /> },
      { path: 'products/:id', element: <ProductDetailPage /> },
      { path: 'categories/:slug', element: <ProductListingPage /> },
      { path: 'search', element: <ProductListingPage /> },
      { path: 'cart', element: <CartPage /> },
      { path: 'wishlist', element: <WishlistPage /> },
      { path: 'checkout', element: <CheckoutPage /> },
      { path: 'checkout/success', element: <CheckoutSuccessPage /> },
      {
        path: 'orders',
        element: (
          <ProtectedRoute>
            <OrdersPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'orders/:id',
        element: (
          <ProtectedRoute>
            <OrderDetailPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'account',
        element: (
          <ProtectedRoute>
            <AccountPage />
          </ProtectedRoute>
        ),
      },
      { path: 'account/*', element: <ProtectedRoute><AccountPage /></ProtectedRoute> },
      { path: 'unauthorized', element: <UnauthorizedPage /> },
      { path: 'server-error', element: <ServerErrorPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
      { path: '/reset-password', element: <ResetPasswordPage /> },
      { path: '/verify-email', element: <VerifyEmailPage /> },
      { path: '/verify-otp', element: <VerifyOtpPage /> },
    ],
  },
  {
    path: '/seller',
    element: (
      <RoleBasedRoute allowedRoles={['seller', 'admin']}>
        <SellerLayout />
      </RoleBasedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/seller/dashboard" replace /> },
      { path: 'dashboard', element: <SellerDashboardPage /> },
      { path: 'products', element: <SellerProductsPage /> },
      { path: 'products/new', element: <SellerProductFormPage /> },
      { path: 'products/:id/edit', element: <SellerProductFormPage /> },
      { path: 'inventory', element: <SellerInventoryPage /> },
      { path: 'orders', element: <SellerOrdersPage /> },
      { path: 'orders/:id', element: <SellerOrdersPage /> },
      { path: 'analytics', element: <SellerAnalyticsPage /> },
      { path: 'reviews', element: <SellerReviewsPage /> },
      { path: 'profile', element: <SellerProfileSettingsPage mode="profile" /> },
      { path: 'settings', element: <SellerProfileSettingsPage mode="settings" /> },
    ],
  },
  {
    path: '/admin',
    element: (
      <RoleBasedRoute allowedRoles={['admin']}>
        <AdminLayout />
      </RoleBasedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/admin/dashboard" replace /> },
      { path: 'dashboard', element: <AdminDashboardPage /> },
      { path: 'users', element: <AdminUsersPage /> },
      { path: 'users/:id', element: <AdminUsersPage /> },
      { path: 'sellers', element: <AdminSellersPage /> },
      { path: 'sellers/:id', element: <AdminSellersPage /> },
      { path: 'products', element: <AdminProductsPage /> },
      { path: 'orders', element: <AdminOrdersPage /> },
      { path: 'orders/:id', element: <AdminOrdersPage /> },
      { path: 'categories', element: <AdminCategoriesPage /> },
      { path: 'payments', element: <AdminPaymentsPage /> },
      { path: 'analytics', element: <AdminAnalyticsPage /> },
      { path: 'reports', element: <AdminSettingsPage title="Reports Export" /> },
      { path: 'settings', element: <AdminSettingsPage title="Platform Settings" /> },
    ],
  },
])
