import { ApiError } from '@/types'

/**
 * Cliente HTTP tipado para el backend Spring Boot.
 * - Base URL desde VITE_API_URL (raíz, sin context-path).
 * - Inyección de Bearer token + refresh automático (single-flight) en 401.
 * - Parseo de errores ProblemDetail (RFC 7807): detail + errors{field:msg}.
 * El handler de auth se registra al arrancar la app (authStore).
 */

const RAW_BASE_URL = (
  (import.meta.env.VITE_API_URL as string | undefined) ?? ''
).replace(/\/$/, '')

/**
 * Base absoluta de la API. Si VITE_API_URL está vacío (desarrollo con el proxy
 * de Vite) se usa el origen actual (mismo origen) para que el proxy reenvíe.
 */
const API_BASE =
  RAW_BASE_URL ||
  (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:8080')

interface Tokens {
  token: string
  refreshToken: string | null
  expiresIn: number
}

export interface AuthHandler {
  getAccessToken: () => string | null
  getRefreshToken: () => string | null
  onTokens: (tokens: Tokens) => void
  onAuthExpired: () => void
}

let auth: AuthHandler | null = null

export const setAuthHandler = (handler: AuthHandler) => {
  auth = handler
}

type Query = Record<string, string | number | boolean | null | undefined>

interface RequestOptions<TBody> {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: TBody
  params?: Query
  /** Envía Authorization + refresh en 401. Por defecto true. */
  secure?: boolean
  signal?: AbortSignal
  isRetry?: boolean
}

const buildUrl = (path: string, params?: Query) => {
  const url = new URL(path, API_BASE)
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === '') continue
      url.searchParams.set(key, String(value))
    }
  }
  return url.toString()
}

const parseError = async (res: Response): Promise<ApiError> => {
  let message = res.statusText || `Error ${res.status}`
  let errors: Record<string, string> = {}
  try {
    const data = (await res.json()) as {
      detail?: string
      message?: string
      errors?: Record<string, string>
    }
    if (data) {
      message = data.detail ?? data.message ?? message
      if (data.errors && typeof data.errors === 'object') errors = data.errors
    }
  } catch {
    // sin cuerpo JSON
  }
  return new ApiError(res.status, message, errors)
}

let refreshing: Promise<boolean> | null = null

const refreshTokens = async (): Promise<boolean> => {
  if (!auth) return false
  const refresh = auth.getRefreshToken()
  if (!refresh) return false
  if (!refreshing) {
    refreshing = (async () => {
      try {
        const res = await fetch(buildUrl('/auth/refresh'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ refreshToken: refresh }),
        })
        if (!res.ok) return false
        const data = (await res.json()) as Tokens
        auth?.onTokens(data)
        return true
      } catch {
        return false
      } finally {
        refreshing = null
      }
    })()
  }
  return refreshing
}

export async function api<TResponse, TBody = unknown>(
  path: string,
  options: RequestOptions<TBody> = {},
): Promise<TResponse> {
  const { method = 'GET', body, params, secure = true, signal } = options

  // FormData (subida de imágenes): el navegador fija solo el Content-Type con
  // el boundary; si lo forzáramos a JSON el backend no podría leer las partes.
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData

  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined && !isFormData) headers['Content-Type'] = 'application/json'

  if (secure && auth) {
    const token = auth.getAccessToken()
    if (token) headers['Authorization'] = `Bearer ${token}`
  }

  const res = await fetch(buildUrl(path, params), {
    method,
    headers,
    body:
      body === undefined
        ? undefined
        : isFormData
          ? body
          : JSON.stringify(body),
    signal,
  })

  if (res.status === 401 && secure && !options.isRetry && path !== '/auth/refresh') {
    const renewed = await refreshTokens()
    if (renewed) {
      return api<TResponse, TBody>(path, { ...options, isRetry: true })
    }
    auth?.onAuthExpired()
  }

  if (!res.ok) throw await parseError(res)
  if (res.status === 204) return undefined as TResponse
  return (await res.json()) as TResponse
}

export const apiGet = <T>(
  path: string,
  params?: Query,
  opts: { signal?: AbortSignal } = {},
) => api<T>(path, { method: 'GET', params, ...opts })

export const apiPost = <T, B = unknown>(
  path: string,
  body?: B,
  secure = true,
) => api<T, B>(path, { method: 'POST', body, secure })

export const apiPut = <T, B = unknown>(path: string, body?: B, secure = true) =>
  api<T, B>(path, { method: 'PUT', body, secure })

export const apiPatch = <T, B = unknown>(path: string, body?: B, secure = true) =>
  api<T, B>(path, { method: 'PATCH', body, secure })

export const apiDelete = <T>(path: string, secure = true) =>
  api<T>(path, { method: 'DELETE', secure })