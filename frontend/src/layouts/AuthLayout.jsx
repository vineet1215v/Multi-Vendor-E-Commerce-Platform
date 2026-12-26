import { Outlet } from 'react-router-dom'
import { ShieldCheck, Truck, Store } from 'lucide-react'
import { Logo } from '@/components/common/CommonComponents'

export function AuthLayout() {
  return (
    <div className="grid min-h-svh lg:grid-cols-12">
      <aside className="hidden flex-col justify-between bg-[var(--color-primary-900)] p-10 text-white lg:col-span-5 lg:flex">
        <Logo light />
        <div className="space-y-6">
          <h1 className="text-3xl font-bold leading-tight text-white">
            One marketplace for buyers, independent sellers & platform admins.
          </h1>
          <p className="text-sm leading-relaxed text-indigo-200">
            Built with production-style architecture: JWT bearer auth, HttpOnly refresh cookie rotation, Zod validation, and role-based dashboards.
          </p>
          <div className="space-y-3 pt-2 text-sm text-indigo-100">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
                <Store className="h-4 w-4" />
              </span>
              Multi-vendor catalog & seller storefronts
            </div>
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
                <Truck className="h-4 w-4" />
              </span>
              Fast pan-India delivery tracking & UPI ready checkout
            </div>
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
                <ShieldCheck className="h-4 w-4" />
              </span>
              Secure role-based access boundaries
            </div>
          </div>
        </div>
        <p className="text-xs text-indigo-300">
          © {new Date().getFullYear()} Bazaara Marketplace
        </p>
      </aside>
      <main className="flex flex-col items-center justify-center bg-[var(--color-bg)] px-4 py-10 sm:px-6 lg:col-span-7">
        <div className="mb-6 lg:hidden">
          <Logo />
        </div>
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
