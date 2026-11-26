import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { mergeGuestCartOnLogin } from '@/features/cart/api/merge-guest-cart'
import { useAuthStore, type AuthUser } from '../store/auth-store'
import { authApi, authQueryKeys, type UserProfile } from '../api/auth-api'
import type { LoginForm, RegisterForm } from '../schemas/auth'

const toAuthUser = (me: UserProfile): AuthUser => ({
  id: me.id,
  name: me.name,
  lastName: me.lastName,
  email: me.email,
  role: me.role,
  active: me.active,
  emailVerified: me.emailVerified,
  created: me.created,
  updated: me.updated,
})

/** Estado actual de la sesión. */
export const useAuth = () => {
  const token = useAuthStore((s) => s.token)
  const user = useAuthStore((s) => s.user)
  const setAuth = useAuthStore((s) => s.setAuth)
  const setUser = useAuthStore((s) => s.setUser)
  const clear = useAuthStore((s) => s.clear)
  return {
    token,
    user,
    isAuthenticated: token !== null,
    isAdmin: user?.role === 'ADMIN',
    setAuth,
    setUser,
    clear,
  }
}

/** Refresca el perfil del usuario autenticado (rol). */
export const useProfile = () => {
  const isAuthenticated = useAuthStore((s) => s.token !== null)
  return useQuery({
    queryKey: authQueryKeys.me,
    queryFn: async () => {
      const me = await authApi.me()
      useAuthStore.getState().setUser(toAuthUser(me))
      return me
    },
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 5,
  })
}

export const useLogin = () => {
  const setAuth = useAuthStore((s) => s.setAuth)
  const setUser = useAuthStore((s) => s.setUser)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (values: LoginForm) => {
      const tokens = await authApi.login(values)
      setAuth(tokens)
      const me = await authApi.me()
      setUser(toAuthUser(me))
      return me
    },
    onSuccess: async () => {
      await mergeGuestCartOnLogin()
      await queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })
}

export const useRegister = () => {
  const setAuth = useAuthStore((s) => s.setAuth)
  const setUser = useAuthStore((s) => s.setUser)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (values: RegisterForm) => {
      const payload = {
        name: values.name || undefined,
        lastName: values.lastName || undefined,
        email: values.email,
        password: values.password,
      }
      const tokens = await authApi.register(payload)
      setAuth(tokens)
      const me = await authApi.me()
      setUser(toAuthUser(me))
      return me
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })
}

export const useLogout = () => {
  const clear = useAuthStore((s) => s.clear)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const token = useAuthStore.getState().token
      if (token) await authApi.logout({ token })
    },
    onSuccess: () => {
      clear()
      queryClient.clear()
    },
    onError: () => {
      // Aunque falle el logout en servidor, cerramos sesión localmente.
      clear()
      queryClient.clear()
    },
  })
}