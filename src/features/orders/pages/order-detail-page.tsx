import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Ban, CreditCard, Trash2 } from 'lucide-react'
import { Container } from '@/components/common/container'
import { ErrorBox } from '@/components/common/error-box'
import { Breadcrumbs } from '@/components/common/breadcrumbs'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/common/status-badge'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import { useToast } from '@/components/ui/toast'
import { useAuth } from '@/features/auth/hooks/use-auth'
import {
  useCancelOrder,
  useDeleteOrder,
  useOrder,
  usePayOrder,
  useUpdateOrderStatus,
} from '../hooks/use-orders'
import { OrderItemsTable } from '../components/order-items-table'
import { OrderStatusSelect } from '../components/order-status-select'
import { formatDateTime, formatMoney } from '@/lib/format'
import { errorMessage } from '@/lib/error-message'
import type { OrderStatus } from '@/types'
import { ApiError } from '@/types'

export const OrderDetailPage = () => {
  const { id } = useParams()
  const orderId = Number(id)
  const { data: order, isLoading, isError, error, refetch } = useOrder(orderId)
  const { isAdmin } = useAuth()
  const pay = usePayOrder()
  const cancel = useCancelOrder()
  const updateStatus = useUpdateOrderStatus()
  const deleteOrder = useDeleteOrder()
  const { success, error: toastError } = useToast()
  const [nextStatus, setNextStatus] = useState<OrderStatus | ''>('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    if (order) setNextStatus(order.status)
  }, [order])

  const notFound = error instanceof ApiError && error.status === 404

  /** Ejecuta una acción del pedido mostrando el error del backend si falla. */
  const runAction = async (action: () => Promise<unknown>, failMessage: string) => {
    try {
      await action()
    } catch (err) {
      toastError(failMessage, errorMessage(err, ''))
    }
  }

  const handlePay = () =>
    runAction(async () => {
      await pay.mutateAsync(orderId)
      success('Pedido pagado', `Pedido #${orderId}`)
    }, 'No se pudo pagar')

  const handleCancel = () =>
    runAction(async () => {
      await cancel.mutateAsync(orderId)
      success('Pedido cancelado', `Pedido #${orderId}`)
    }, 'No se pudo cancelar')

  const handleStatus = () => {
    if (!nextStatus) return
    return runAction(async () => {
      await updateStatus.mutateAsync({ orderId, body: { status: nextStatus } })
      success('Estado actualizado')
    }, 'Transición no permitida')
  }

  const handleDelete = () =>
    runAction(async () => {
      await deleteOrder.mutateAsync(orderId)
      success('Pedido eliminado')
      window.history.back()
    }, 'No se pudo eliminar')

  if (isLoading) {
    return (
      <Container className="py-8">
        <div className="space-y-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-64 w-full rounded-lg" />
        </div>
      </Container>
    )
  }

  if (notFound) {
    return (
      <Container className="py-16 text-center">
        <h1 className="text-2xl font-semibold">Pedido no encontrado</h1>
        <Button asChild className="mt-4" variant="outline">
          <Link to="/orders">Volver a mis pedidos</Link>
        </Button>
      </Container>
    )
  }

  if (isError) {
    return (
      <Container className="py-8">
        <ErrorBox error={error} onRetry={() => void refetch()} />
      </Container>
    )
  }

  const busy = pay.isPending || cancel.isPending || updateStatus.isPending || deleteOrder.isPending

  return (
    <Container className="py-8">
      <Breadcrumbs
        className="mb-4"
        items={[
          { label: 'Inicio', to: '/' },
          { label: 'Mis pedidos', to: '/orders' },
          { label: `Pedido #${order!.id}` },
        ]}
      />

      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Pedido #{order!.id}</h1>
          <p className="text-sm text-muted-foreground">{formatDateTime(order!.created)}</p>
        </div>
        <StatusBadge status={order!.status} />
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_18rem]">
        <div className="space-y-6">
          <OrderItemsTable items={order!.items} />
        </div>

        <aside className="h-fit space-y-4 rounded-lg border border-border bg-card p-6 lg:sticky lg:top-24">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <span className="font-medium">Total</span>
            <span className="font-display text-2xl font-semibold tabular-nums">
              {formatMoney(order!.totalAmount)}
            </span>
          </div>

          {isAdmin ? (
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="order-status">
                Cambiar estado
              </label>
              <OrderStatusSelect
                id="order-status"
                value={nextStatus}
                onChange={setNextStatus}
              />
              <Button className="w-full" onClick={() => void handleStatus()} loading={updateStatus.isPending} disabled={busy || nextStatus === order!.status}>
                Actualizar estado
              </Button>
              {order!.status === 'PENDING' ? (
                <Button variant="destructive" className="w-full" onClick={() => setConfirmDelete(true)} disabled={busy}>
                  <Trash2 className="size-4" />
                  Eliminar pedido
                </Button>
              ) : null}
            </div>
          ) : (
            <div className="space-y-2">
              {order!.status === 'PENDING' ? (
                <Button className="w-full" onClick={handlePay} loading={pay.isPending} disabled={busy}>
                  <CreditCard className="size-4" />
                  Pagar pedido
                </Button>
              ) : null}
              {order!.status === 'PENDING' || order!.status === 'PAID' ? (
                <Button variant="outline" className="w-full" onClick={handleCancel} disabled={busy}>
                  <Ban className="size-4" />
                  Cancelar pedido
                </Button>
              ) : null}
            </div>
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="¿Eliminar el pedido?"
        description="Solo se pueden eliminar pedidos en estado PENDING."
        confirmLabel="Eliminar"
        destructive
        loading={deleteOrder.isPending}
        onConfirm={handleDelete}
      />
    </Container>
  )
}