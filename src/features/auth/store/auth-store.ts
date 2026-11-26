import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { Role } from '@/types'

/** Usuario autenticado (mapeado de UserResponse del backend). */
export interface AuthUser {
  id: number
  name: string
  lastName: string
  email: string
  role: Role
  active: boolean
  emailVerified: boolean
  created?: string | null
  updated?: string | null
}

interface AuthState {
  token: string | null
  refreshToken: string | null
  expiresIn: number | null
  user: AuthUser | null
  setAuth: (data: {
    token: string
    refreshToken: string | null
    expiresIn: number
    user?: AuthUser | null
  }) => void
  setUser: (user: AuthUser | null) => void
  clear: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      refreshToken: null,
      expiresIn: null,
      user: null,
      setAuth: ({ token, refreshToken, expiresIn, user }) =>
        set((state) => ({
          token,
          refreshToken,
          expiresIn,
          user: user !== undefined ? user : state.user,
        })),
      setUser: (user) => set({ user }),
      clear: () =>
        set({ token: null, refreshToken: null, expiresIn: null, user: null }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        token: state.token,
        refreshToken: state.refreshToken,
        expiresIn: state.expiresIn,
        user: state.user,
      }),
    },
  ),
)

export const selectIsAuthenticated = (state: AuthState) => state.token !== null
export const selectIsAdmin = (state: AuthState) => state.user?.role === 'ADMIN'