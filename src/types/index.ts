/**
 * Tipos compartidos verificables contra el backend (Spring Boot).
 * Sincronizados con los DTOs de com.angel.ecomerce.dto.* y los enums.
 */

export type Role = 'ADMIN' | 'CUSTOMER'

export const ORDER_STATUSES = [
  'PENDING',
  'PAID',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: 'Pendiente',
  PAID: 'Pagada',
  SHIPPED: 'Enviada',
  DELIVERED: 'Entregada',
  CANCELLED: 'Cancelada',
}

export const ROLE_LABEL: Record<Role, string> = {
  ADMIN: 'Administrador',
  CUSTOMER: 'Cliente',
}

/** Página de Spring Data (Page<T>) tal y como se serializa a JSON. */
export interface Page<T> {
  content: T[]
  pageable?: unknown
  totalElements: number
  totalPages: number
  last: boolean
  size: number
  number: number
  first: boolean
  numberOfElements: number
  empty: boolean
}

/** Problema RFC 7807 (ProblemDetail de Spring) o error estándar. */
export interface ApiFieldErrors {
  [field: string]: string
}

export class ApiError extends Error {
  readonly status: number
  readonly errors: ApiFieldErrors

  constructor(status: number, message: string, errors: ApiFieldErrors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

export const isApiError = (error: unknown): error is ApiError =>
  error instanceof ApiError ||
  (typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    'message' in error)