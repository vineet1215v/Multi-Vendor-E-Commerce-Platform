import { Link } from 'react-router-dom'
import { Logo } from '@/components/common/CommonComponents'

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[var(--color-border)] bg-slate-900 text-slate-300">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Logo light />
          <p className="text-sm leading-relaxed text-slate-400">
            India&apos;s modern multi-vendor marketplace connecting independent sellers and trusted brands directly with customers nationwide.
          </p>
          <p className="text-xs text-slate-500">
            Currency: INR (₹) • Mock Frontend Build
          </p>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">Shop</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link to="/products" className="hover:text-white">All Products</Link></li>
            <li><Link to="/categories/electronics" className="hover:text-white">Electronics</Link></li>
            <li><Link to="/categories/fashion" className="hover:text-white">Fashion</Link></li>
            <li><Link to="/categories/home-kitchen" className="hover:text-white">Home & Kitchen</Link></li>
            <li><Link to="/categories/beauty-care" className="hover:text-white">Beauty & Care</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">Customer Care</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link to="/account" className="hover:text-white">My Account</Link></li>
            <li><Link to="/orders" className="hover:text-white">Track Orders</Link></li>
            <li><Link to="/wishlist" className="hover:text-white">Wishlist</Link></li>
            <li><Link to="/cart" className="hover:text-white">Shopping Cart</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">Portals</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link to="/seller/dashboard" className="hover:text-white">Seller Dashboard</Link></li>
            <li><Link to="/seller/products/new" className="hover:text-white">Add a Product</Link></li>
            <li><Link to="/admin/dashboard" className="hover:text-white">Admin Console</Link></li>
            <li><Link to="/login" className="hover:text-white">Sign In / Demo Roles</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Bazaara Multi-Vendor Marketplace. Educational MERN Architecture.</p>
          <p>Built with React, Redux Toolkit, Tailwind CSS & Axios</p>
        </div>
      </div>
    </footer>
  )
}
