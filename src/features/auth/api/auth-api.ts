import { apiGet, apiPost } from '@/lib/api/http'
import type { Role } from '@/types'

/** Contratos de autenticación sincronizados con el backend (dto.auth + users). */
export interface TokenPayload {
  token: string
  type: string
  expiresIn: number
  refreshToken: string | null
}

export interface LoginBody {
  email: string
  password: string
}

export interface RegisterBody {
  name?: string
  lastName?: string
  email: string
  password: string
}

export interface LogoutBody {
  token: string
}

export interface UserProfile {
  id: number
  name: string
  lastName: string
  email: string
  role: Role
  active: boolean
  emailVerified: boolean
  created: string
  updated: string
}

export const authApi = {
  login: (body: LoginBody) =>
    apiPost<TokenPayload>('/auth/login', body, false),
  register: (body: RegisterBody) =>
    apiPost<TokenPayload>('/auth/register', body, false),
  logout: (body: LogoutBody) => apiPost<void>('/auth/logout', body, false),
  me: () => apiGet<UserProfile>('/users/me'),
  forgotPassword: (body: { email: string }) =>
    apiPost<{ token: string }>('/auth/forgot-password', body, false),
  resetPassword: (body: { token: string; password: string }) =>
    apiPost<void>('/auth/reset-password', body, false),
  verifyEmail: () => apiPost<{ token: string }>('/auth/verify-email'),
  confirmVerifyEmail: (body: { token: string }) =>
    apiPost<void>('/auth/verify-email/confirm', body, false),
}

export const authQueryKeys = {
  me: ['auth', 'me'] as const,
}