import type { ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { queryClient } from '@/lib/queryClient'
import { setAuthHandler } from '@/lib/api/http'
import { useAuthStore } from '@/features/auth/store/auth-store'
import { ToastProvider } from '@/components/ui/toast'
import { TooltipProvider } from '@/components/ui/tooltip'

// Registro síncrono al cargar el módulo: garantiza que las primeras queries de
// los componentes hijos incluyan el Bearer token. Hacerlo en un useEffect corría
// después de que los hijos montaran sus queries y provocaba un 401 inicial que
// obligaba a refrescar el token en cada carga.
setAuthHandler({
  getAccessToken: () => useAuthStore.getState().token,
  getRefreshToken: () => useAuthStore.getState().refreshToken,
  onTokens: ({ token, refreshToken, expiresIn }) =>
    useAuthStore.getState().setAuth({ token, refreshToken, expiresIn }),
  onAuthExpired: () => useAuthStore.getState().clear(),
})

export const AppProviders = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider delayDuration={200}>
      <ToastProvider>{children}</ToastProvider>
    </TooltipProvider>
    {import.meta.env.DEV ? <ReactQueryDevtools initialIsOpen={false} /> : null}
  </QueryClientProvider>
)