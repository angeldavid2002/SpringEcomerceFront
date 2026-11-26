import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/features/auth/store/auth-store'
import { useProfile } from '@/features/auth/hooks/use-auth'
import { Spinner } from '@/components/ui/spinner'

const RouteSpinner = () => (
  <div className="flex min-h-svh items-center justify-center">
    <Spinner label="Verificando sesión" />
  </div>
)

const nextParam = (location: ReturnType<typeof useLocation>) =>
  encodeURIComponent(`${location.pathname}${location.search}`)

export const RequireAuth = () => {
  const isAuthenticated = useAuthStore((s) => s.token !== null)
  const location = useLocation()
  if (!isAuthenticated) return <Navigate to={`/login?next=${nextParam(location)}`} replace />
  return <Outlet />
}

export const RequireAdmin = () => {
  const isAuthenticated = useAuthStore((s) => s.token !== null)
  const user = useAuthStore((s) => s.user)
  const location = useLocation()
  const profile = useProfile()

  if (!isAuthenticated) return <Navigate to={`/login?next=${nextParam(location)}`} replace />
  if (!user) {
    return profile.isPending ? <RouteSpinner /> : <Navigate to="/" replace />
  }
  if (user.role !== 'ADMIN') return <Navigate to="/" replace />
  return <Outlet />
}