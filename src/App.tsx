import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { StoreLayout } from '@/components/common/store-layout'
import { AdminLayout } from '@/components/common/admin-layout'
import { RequireAdmin, RequireAuth } from '@/app/guards'
import { HomePage } from '@/features/home/pages/home-page'
import { NotFoundPage } from '@/features/common/pages/not-found-page'
import { CatalogPage } from '@/features/products/pages/catalog-page'
import { ProductDetailPage } from '@/features/products/pages/product-detail-page'
import { LoginPage } from '@/features/auth/pages/login-page'
import { RegisterPage } from '@/features/auth/pages/register-page'
import { CartPage } from '@/features/cart/pages/cart-page'
import { CheckoutPage } from '@/features/cart/pages/checkout-page'
import { OrdersListPage } from '@/features/orders/pages/orders-list-page'
import { OrderDetailPage } from '@/features/orders/pages/order-detail-page'
import { AccountPage } from '@/features/user/pages/account-page'
import { AdminDashboardPage } from '@/features/admin/pages/admin-dashboard-page'
import { AdminProductsPage } from '@/features/products/pages/admin-products-page'
import { AdminCategoriesPage } from '@/features/categories/pages/admin-categories-page'
import { AdminInventoryPage } from '@/features/inventory/pages/admin-inventory-page'
import { AdminOrdersPage } from '@/features/orders/pages/admin-orders-page'
import { AdminUsersPage } from '@/features/user/pages/admin-users-page'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<StoreLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<CatalogPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route element={<RequireAuth />}>
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/orders" element={<OrdersListPage />} />
            <Route path="/orders/:id" element={<OrderDetailPage />} />
            <Route path="/account" element={<AccountPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route element={<RequireAdmin />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="inventory" element={<AdminInventoryPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App