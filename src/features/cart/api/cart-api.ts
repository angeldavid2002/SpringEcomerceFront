import { apiDelete, apiGet, apiPost, apiPut } from '@/lib/api/http'

/** Contratos de carrito sincronizados con dto.cart del backend. */
export interface CartItemResponse {
  id: number
  productId: number
  productName: string
  productPrice: number
  quantity: number
  subtotal: number
}

export interface CartResponse {
  id: number
  userId: number
  items: CartItemResponse[]
  total: number
  createdAt: string
  updatedAt: string
}

export interface CartItemBody {
  productId: number
  quantity: number
}

export const cartApi = {
  get: () => apiGet<CartResponse>('/cart'),
  add: (body: CartItemBody) => apiPost<CartItemResponse>('/cart', body),
  update: (body: CartItemBody) => apiPut<CartItemResponse>('/cart', body),
  remove: (productId: number) => apiDelete<void>(`/cart/${productId}`),
  clear: () => apiDelete<void>('/cart'),
}

export const cartQueryKeys = {
  cart: ['cart'] as const,
} as const