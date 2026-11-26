import type { OrderStatus } from '@/types'

/** Contratos de pedidos sincronizados con dto.order / dto.orderitem. */
export interface OrderItem {
  id: number
  productId: number
  productName: string
  quantity: number
  unitPrice: number
  subtotal: number
}

export interface OrderResponse {
  id: number
  userId: number
  userName: string
  addressId: number
  status: OrderStatus
  totalAmount: number
  created: string
  updated: string
  items: OrderItem[]
}

export interface OrderSummary {
  id: number
  userId: number
  userName: string
  addressId: number
  status: OrderStatus
  totalAmount: number
  created: string
  updated: string
}

export interface OrderCreateBody {
  userId: number
  addressId: number
}

export interface OrderItemBody {
  productId: number
  quantity: number
}

export interface OrderItemQuantityBody {
  quantity: number
}

export interface OrderStatusBody {
  status: OrderStatus
}