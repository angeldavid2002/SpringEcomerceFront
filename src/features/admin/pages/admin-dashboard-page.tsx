import { Link } from 'react-router-dom'
import { AlertTriangle, ListTree, PackageSearch, Receipt, Users, Warehouse } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorBox } from '@/components/common/error-box'
import { useAllOrders } from '@/features/orders'
import { useUsers } from '@/features/user'
import { useAllCategories } from '@/features/categories'
import { useInventories } from '@/features/inventory'
import { useProducts } from '@/features/products'
import type { ProductFilters } from '@/features/products'

const DASHBOARD_PRODUCTS: ProductFilters = {
  search: '',
  categoryId: null,
  minPrice: null,
  maxPrice: null,
  minRating: null,
  page: 0,
  limit: 1,
}

interface StatCardProps {
  to: string
  label: string
  icon: LucideIcon
  value: number | null
  hint?: string
  accent?: boolean
}

const StatCard = ({ to, label, icon: Icon, value, hint, accent }: StatCardProps) => (
  <Link
    to={to}
    className="group flex items-center gap-4 rounded-lg border border-border bg-card p-5 transition-shadow hover:shadow-md"
  >
    <div
      className={
        accent
          ? 'flex size-11 items-center justify-center rounded-lg bg-accent text-accent-foreground'
          : 'flex size-11 items-center justify-center rounded-lg bg-secondary text-secondary-foreground'
      }
    >
      <Icon className="size-5" />
    </div>
    <div className="flex-1">
      <p className="text-sm text-muted-foreground">{label}</p>
      {value === null ? (
        <Skeleton className="mt-1 h-7 w-14" />
      ) : (
        <p className="font-display text-2xl font-semibold tabular-nums">{value}</p>
      )}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  </Link>
)

export const AdminDashboardPage = () => {
  const products = useProducts(DASHBOARD_PRODUCTS)
  const orders = useAllOrders()
  const users = useUsers()
  const categories = useAllCategories()
  const inventory = useInventories()

  const someError = products.isError || orders.isError || users.isError || categories.isError || inventory.isError

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Panel</h1>
        <p className="text-sm text-muted-foreground">Resumen del estado de la tienda.</p>
      </header>

      {someError ? (
        <ErrorBox error={new Error('No se pudieron cargar algunas métricas.')} onRetry={() => window.location.reload()} />
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          to="/admin/products"
          label="Productos"
          icon={PackageSearch}
          value={products.data ? products.data.totalElements : null}
        />
        <StatCard to="/admin/categories" label="Categorías" icon={ListTree} value={categories.data ? categories.data.length : null} />
        <StatCard to="/admin/orders" label="Pedidos" icon={Receipt} value={orders.data ? orders.data.length : null} />
        <StatCard to="/admin/users" label="Usuarios" icon={Users} value={users.data ? users.data.length : null} />
        <StatCard
          to="/admin/inventory"
          label="Inventario con stock bajo"
          icon={AlertTriangle}
          value={inventory.data ? inventory.data.filter((i) => i.lowStock).length : null}
          hint={inventory.data ? `${inventory.data.length} productos con inventario` : undefined}
          accent
        />
        <StatCard to="/admin/inventory" label="Registros de inventario" icon={Warehouse} value={inventory.data ? inventory.data.length : null} />
      </div>
    </div>
  )
}