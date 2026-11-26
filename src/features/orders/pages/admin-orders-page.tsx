import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Receipt } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { ErrorBox } from '@/components/common/error-box'
import { EmptyState } from '@/components/common/empty-state'
import { StatusBadge } from '@/components/common/status-badge'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { TBody, TD, TH, THead, TR, Table } from '@/components/ui/table'
import { useAllOrders } from '../hooks/use-orders'
import { formatDateTime, formatMoney } from '@/lib/format'
import { ORDER_STATUSES, type OrderStatus } from '@/types'

const STATUS_FILTERS = ['ALL', ...ORDER_STATUSES] as const

export const AdminOrdersPage = () => {
  const { data: orders, isLoading, isError, error, refetch } = useAllOrders()
  const [status, setStatus] = useState<(typeof STATUS_FILTERS)[number]>('ALL')

  const filtered = (orders ?? []).filter((order) => status === 'ALL' || order.status === status)

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Pedidos</h1>
        <p className="text-sm text-muted-foreground">Todos los pedidos de la tienda.</p>
      </header>

      <div className="max-w-xs space-y-1.5">
        <Label>Filtrar por estado</Label>
        <Select value={status} onValueChange={(v) => setStatus(v as (typeof STATUS_FILTERS)[number])}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_FILTERS.map((s) => (
              <SelectItem key={s} value={s}>
                {s === 'ALL' ? 'Todos' : s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isError ? (
        <ErrorBox error={error} onRetry={() => void refetch()} />
      ) : isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner label="Cargando pedidos" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={<Receipt className="size-6" />} title="Sin pedidos" description="No hay pedidos para este filtro." />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <Table>
            <THead>
              <TR>
                <TH>Pedido</TH>
                <TH>Cliente</TH>
                <TH>Estado</TH>
                <TH>Fecha</TH>
                <TH className="text-right">Total</TH>
                <TH className="text-right">Acciones</TH>
              </TR>
            </THead>
            <TBody>
              {filtered.map((order) => (
                <TR key={order.id}>
                  <TD className="font-medium">#{order.id}</TD>
                  <TD>{order.userName || `Usuario #${order.userId}`}</TD>
                  <TD><StatusBadge status={order.status} /></TD>
                  <TD className="text-muted-foreground">{formatDateTime(order.created)}</TD>
                  <TD className="text-right tabular-nums">{formatMoney(order.totalAmount)}</TD>
                  <TD className="text-right">
                    <Button asChild variant="outline" size="sm">
                      <Link to={`/orders/${order.id}`}>Ver</Link>
                    </Button>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </div>
      )}
    </div>
  )
}

// Silence unused import if OrderStatus type only used indirectly
export type { OrderStatus }