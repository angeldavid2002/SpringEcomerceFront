import { Link } from 'react-router-dom'
import { PackageSearch } from 'lucide-react'
import { Container } from '@/components/common/container'
import { QueryBoundary } from '@/components/common/query-boundary'
import { Breadcrumbs } from '@/components/common/breadcrumbs'
import { Skeleton } from '@/components/ui/skeleton'
import { StatusBadge } from '@/components/common/status-badge'
import { Button } from '@/components/ui/button'
import { useMyOrders } from '../hooks/use-orders'
import { formatDateTime, formatMoney } from '@/lib/format'

const OrdersSkeleton = () => (
  <ul className="space-y-3">
    {Array.from({ length: 4 }).map((_, i) => (
      <li key={i} className="flex items-center justify-between rounded-lg border border-border p-4">
        <div className="space-y-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3 w-40" />
        </div>
        <div className="flex items-center gap-4">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-5 w-16" />
        </div>
      </li>
    ))}
  </ul>
)

export const OrdersListPage = () => {
  const { data: orders, isLoading, isError, error, refetch } = useMyOrders()

  return (
    <Container className="py-8">
      <Breadcrumbs
        className="mb-4"
        items={[
          { label: 'Inicio', to: '/' },
          { label: 'Mis pedidos' },
        ]}
      />

      <header className="mb-6 space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight">Mis pedidos</h1>
        <p className="text-sm text-muted-foreground">Historial de tus compras.</p>
      </header>

      <QueryBoundary
        query={{ isPending: isLoading, isError, error }}
        skeleton={<OrdersSkeleton />}
        isEmpty={!orders || orders.length === 0}
        emptyIcon={<PackageSearch className="size-6" />}
        emptyTitle="Aún no tienes pedidos"
        emptyDescription="Cuando realices una compra, aparecerá aquí."
        emptyAction={
          <Button asChild className="mt-2">
            <Link to="/products">Explorar catálogo</Link>
          </Button>
        }
        onRetry={() => void refetch()}
      >
        <ul className="space-y-3">
          {orders?.map((order) => (
            <li key={order.id}>
              <Link
                to={`/orders/${order.id}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:border-muted-foreground/40"
              >
                <div className="space-y-0.5">
                  <p className="font-medium">Pedido #{order.id}</p>
                  <p className="text-xs text-muted-foreground">{formatDateTime(order.created)}</p>
                </div>
                <div className="flex items-center gap-4">
                  <StatusBadge status={order.status} />
                  <span className="font-display text-base font-semibold tabular-nums">
                    {formatMoney(order.totalAmount)}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </QueryBoundary>
    </Container>
  )
}