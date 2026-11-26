import { ApiError } from '@/types'

/**
 * Mensaje legible de un error desconocido: usa el `detail` del `ProblemDetail`
 * del backend cuando existe y un texto de respaldo en cualquier otro caso.
 */
export const errorMessage = (error: unknown, fallback: string): string =>
  error instanceof ApiError ? error.message : fallback