import { NavLink, Link, Outlet, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  ListTree,
  Menu,
  PackageSearch,
  Receipt,
  Store,
  Users,
  Warehouse,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Container } from '@/components/common/container'
import { Breadcrumbs } from '@/components/common/breadcrumbs'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { APP_NAME } from '@/lib/brand'
import { cn } from '@/lib/cn'
import { ScrollToTop } from '@/app/scroll-to-top'
import { ThemeToggle } from '@/app/theme-toggle'

interface AdminNavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

const ADMIN_NAV: AdminNavItem[] = [
  { to: '/admin', label: 'Panel', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Productos', icon: PackageSearch },
  { to: '/admin/categories', label: 'Categorías', icon: ListTree },
  { to: '/admin/inventory', label: 'Inventario', icon: Warehouse },
  { to: '/admin/orders', label: 'Pedidos', icon: Receipt },
  { to: '/admin/users', label: 'Usuarios', icon: Users },
]

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-sidebar-primary text-sidebar-primary-foreground'
      : 'text-sidebar-foreground hover:bg-sidebar-accent',
  )

const SidebarContent = () => (
  <nav className="flex flex-col gap-1" aria-label="Administración">
    {ADMIN_NAV.map(({ to, label, icon: Icon, end }) => (
      <NavLink key={to} to={to} end={end} className={linkClass}>
        <Icon className="size-4" />
        {label}
      </NavLink>
    ))}
  </nav>
)

export const AdminLayout = () => {
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()

  // Sección activa derivada de la ruta: alimenta el breadcrumb del panel.
  const activeSection =
    ADMIN_NAV.find(({ to, end }) =>
      end ? pathname === to : pathname.startsWith(to),
    ) ?? ADMIN_NAV[0]

  const crumbs = [
    { label: 'Administración', to: '/admin' },
    ...(activeSection.end ? [] : [{ label: activeSection.label }]),
  ]

  return (
    <div className="flex min-h-svh flex-col">
      <ScrollToTop />
      <header className="sticky top-0 z-40 border-b border-border bg-sidebar/95 backdrop-blur">
        <Container className="flex h-16 items-center gap-3">
          <span className="font-display text-lg font-semibold tracking-tight">
            {APP_NAME} <span className="text-muted-foreground">· Admin</span>
          </span>

          <div className="ml-auto flex items-center gap-1">
            <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
              <Link to="/">
                <Store className="size-4" />
                Ver tienda
              </Link>
            </Button>
            <ThemeToggle />
            <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden" aria-label="Menú de administración">
                  <Menu />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {ADMIN_NAV.map(({ to, label, icon: Icon }) => (
                  <DropdownMenuItem key={to} asChild onSelect={() => setMenuOpen(false)}>
                    <Link to={to} className="flex items-center gap-2">
                      <Icon className="size-4" />
                      {label}
                    </Link>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuItem asChild>
                  <Link to="/" className="flex items-center gap-2">
                    <Store className="size-4" />
                    Ver tienda
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </Container>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-8 px-4 py-8 sm:px-6 lg:px-8">
        <aside className="hidden w-56 shrink-0 md:block">
          <div className="sticky top-24 rounded-xl border border-sidebar-border bg-sidebar p-3">
            <SidebarContent />
          </div>
        </aside>
        {/* `<main>` mantiene el landmark de contenido principal (paridad con la tienda). */}
        <main className="min-w-0 flex-1">
          <Breadcrumbs items={crumbs} className="mb-6" />
          <Outlet />
        </main>
      </div>
    </div>
  )
}