import { Outlet } from 'react-router-dom'
import { Navbar } from '@/components/navigation/Navbar'
import { Footer } from '@/components/navigation/Footer'
import { ProductQuickViewModal } from '@/components/products/ProductQuickViewModal'
import { AiAssistantDrawer } from '@/features/ai-assistant/AiAssistantDrawer'

export function MainLayout() {
  return (
    <div className="flex min-h-svh flex-col bg-[var(--color-bg)]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ProductQuickViewModal />
      <AiAssistantDrawer />
    </div>
  )
}
