import { Outlet } from 'react-router-dom'
import { ScrollToTop } from '@/app/scroll-to-top'
import { StoreHeader } from './store-header'
import { StoreFooter } from './store-footer'

export const StoreLayout = () => (
  <div className="flex min-h-svh flex-col">
    <ScrollToTop />
    <StoreHeader />
    <main className="flex-1">
      <Outlet />
    </main>
    <StoreFooter />
  </div>
)