import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { orderQueryKeys, ordersApi } from '../api/orders-api'
import type {
  OrderCreateBody,
  OrderItemBody,
  OrderItemQuantityBody,
  OrderStatusBody,
} from '../types'
import type { OrderStatus } from '@/types'

export const useMyOrders = () =>
  useQuery({
    queryKey: orderQueryKeys.me(),
    queryFn: ordersApi.me,
    staleTime: 1000 * 60,
  })

export const useAllOrders = (enabled = true) =>
  useQuery({
    queryKey: orderQueryKeys.all,
    queryFn: ordersApi.all,
    enabled,
  })

export const useOrder = (id: number) =>
  useQuery({
    queryKey: orderQueryKeys.detail(id),
    queryFn: () => ordersApi.byId(id),
    enabled: Number.isFinite(id) && id > 0,
    staleTime: 1000 * 30,
  })

const invalidateAll = (queryClient: ReturnType<typeof useQueryClient>) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: orderQueryKeys.all }),
    queryClient.invalidateQueries({ queryKey: orderQueryKeys.me() }),
  ])

export const useCreateOrder = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: OrderCreateBody) => ordersApi.create(body),
    onSuccess: () => invalidateAll(queryClient),
  })
}

export const useAddOrderItem = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ orderId, body }: { orderId: number; body: OrderItemBody }) =>
      ordersApi.addItem(orderId, body),
    onSuccess: () => invalidateAll(queryClient),
  })
}

export const useUpdateOrderItem = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      orderId,
      itemId,
      body,
    }: {
      orderId: number
      itemId: number
      body: OrderItemQuantityBody
    }) => ordersApi.updateItem(orderId, itemId, body),
    onSuccess: () => invalidateAll(queryClient),
  })
}

export const useRemoveOrderItem = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ orderId, itemId }: { orderId: number; itemId: number }) =>
      ordersApi.removeItem(orderId, itemId),
    onSuccess: () => invalidateAll(queryClient),
  })
}

export const usePayOrder = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (orderId: number) => ordersApi.pay(orderId),
    onSuccess: () => invalidateAll(queryClient),
  })
}

export const useCancelOrder = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (orderId: number) => ordersApi.cancel(orderId),
    onSuccess: () => invalidateAll(queryClient),
  })
}

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ orderId, body }: { orderId: number; body: OrderStatusBody }) =>
      ordersApi.updateStatus(orderId, body),
    onSuccess: () => invalidateAll(queryClient),
  })
}

export const useDeleteOrder = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (orderId: number) => ordersApi.remove(orderId),
    onSuccess: () => invalidateAll(queryClient),
  })
}

export type { OrderStatus }