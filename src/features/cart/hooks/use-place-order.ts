import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useToast } from '@/components/ui/toast'
import { errorMessage } from '@/lib/error-message'
import { useAddOrderItem, useCreateOrder, usePayOrder } from '@/features/orders'
import { useCart } from './use-cart'

interface UsePlaceOrderArgs {
  /** Usuario que compra; sin él no se puede crear el pedido. */
  userId: number | null
  /** Dirección ya persistida (propia o recién creada en el checkout). */
  addressId: number | null
  /** Publica errores de servidor para mostrarlos en la página. */
  onError: (message: string | null) => void
}

/**
 * Flujo de compra: crear pedido → añadir líneas → vaciar carrito → pagar (o
 * dejar pendiente) → navegar al detalle del pedido. El pedido se conserva
 * aunque falle el pago, igual que hacía el flujo inline del checkout.
 */
export const usePlaceOrder = ({ userId, addressId, onError }: UsePlaceOrderArgs) => {
  const navigate = useNavigate()
  const { items, clear } = useCart()
  const { success, error: toastError } = useToast()
  const createOrder = useCreateOrder()
  const addItem = useAddOrderItem()
  const payOrder = usePayOrder()
  const [submitting, setSubmitting] = useState(false)

  const payExistingOrder = async (orderId: number) => {
    try {
      await payOrder.mutateAsync(orderId)
      success('Pedido pagado', `Pedido #${orderId}`)
    } catch (err) {
      toastError(
        'Pedido creado, pago pendiente',
        errorMessage(err, 'No se pudo completar el pago.'),
      )
    }
  }

  const placeOrder = async (pay: boolean) => {
    if (userId === null) return
    onError(null)

    if (items.length === 0) {
      onError('Tu carrito está vacío.')
      return
    }

    setSubmitting(true)
    try {
      if (addressId === null) {
        setSubmitting(false)
        onError('Guarda o selecciona una dirección de envío.')
        return
      }

      const order = await createOrder.mutateAsync({ userId, addressId })

      for (const item of items) {
        await addItem.mutateAsync({
          orderId: order.id,
          body: { productId: item.productId, quantity: item.quantity },
        })
      }

      clear()

      if (pay) await payExistingOrder(order.id)
      else success('Pedido creado', `Pedido #${order.id}`)

      navigate(`/orders/${order.id}`)
    } catch (err) {
      onError(errorMessage(err, 'No se pudo crear el pedido.'))
    } finally {
      setSubmitting(false)
    }
  }

  return { placeOrder, submitting }
}