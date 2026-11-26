import { useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  PackageSearch,
  ShoppingBag,
  ShoppingCart,
  Store,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { cn } from '@/lib/cn'

export interface StoreNavItem {
  to: string
  label: string
  icon: LucideIcon
  /** `true` solo para la ruta raíz (evita que quede activa en todas las rutas). */
  end?: boolean
}

/** Enlaces principales de la tienda: una sola fuente para barra y menú móvil. */
export const useStoreNavItems = (): StoreNavItem[] => {
  const { isAuthenticated, isAdmin } = useAuth()

  const items: StoreNavItem[] = [
    { to: '/', label: 'Inicio', icon: Store, end: true },
    { to: '/products', label: 'Catálogo', icon: ShoppingBag },
    { to: '/cart', label: 'Carrito', icon: ShoppingCart },
  ]

  if (isAuthenticated) {
    items.push({ to: '/orders', label: 'Pedidos', icon: PackageSearch })
  }
  if (isAdmin) {
    items.push({ to: '/admin', label: 'Admin', icon: LayoutDashboard })
  }

  return items
}

/** Clase de los enlaces de la barra: subraya el enlace de la sección activa. */
export const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'relative text-sm font-medium transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    isActive ? 'text-foreground' : 'text-muted-foreground',
    isActive &&
      'after:absolute after:-bottom-1.5 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-accent',
  )

/** Navega al catálogo con el término indicado (ignora cadenas vacías). */
export const useProductSearch = () => {
  const navigate = useNavigate()
  return (term: string) => {
    const trimmed = term.trim()
    if (trimmed) navigate(`/products?q=${encodeURIComponent(trimmed)}`)
  }
}