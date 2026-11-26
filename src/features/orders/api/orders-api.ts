import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from '@/lib/api/http'
import type {
  OrderCreateBody,
  OrderItemBody,
  OrderItemQuantityBody,
  OrderResponse,
  OrderStatusBody,
  OrderSummary,
} from '../types'
import type { OrderStatus } from '@/types'

export const ordersApi = {
  me: () => apiGet<OrderSummary[]>('/orders/me'),
  all: () => apiGet<OrderSummary[]>('/orders'),
  byId: (id: number) => apiGet<OrderResponse>(`/orders/${id}`),
  byStatus: (status: OrderStatus) => apiGet<OrderSummary[]>(`/orders/status/${status}`),
  create: (body: OrderCreateBody) => apiPost<OrderResponse>('/orders', body),
  addItem: (orderId: number, body: OrderItemBody) =>
    apiPost<OrderResponse>(`/orders/${orderId}/items`, body),
  updateItem: (orderId: number, itemId: number, body: OrderItemQuantityBody) =>
    apiPut<OrderResponse>(`/orders/${orderId}/items/${itemId}`, body),
  removeItem: (orderId: number, itemId: number) =>
    apiDelete<OrderResponse>(`/orders/${orderId}/items/${itemId}`),
  pay: (orderId: number) => apiPost<OrderResponse>(`/orders/${orderId}/pay`),
  cancel: (orderId: number) => apiPatch<OrderResponse>(`/orders/${orderId}/cancel`),
  updateStatus: (orderId: number, body: OrderStatusBody) =>
    apiPatch<OrderResponse>(`/orders/${orderId}/status`, body),
  remove: (orderId: number) => apiDelete<void>(`/orders/${orderId}`),
}

export const orderQueryKeys = {
  all: ['orders'] as const,
  me: () => ['orders', 'me'] as const,
  detail: (id: number) => ['orders', 'detail', id] as const,
} as const