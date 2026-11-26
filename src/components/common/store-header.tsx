import { useState, type FormEvent } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  LogOut,
  Menu,
  PackageSearch,
  Search,
  ShoppingBag,
  ShoppingCart,
  Store,
  User as UserIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Container } from '@/components/common/container'
import { useAuth, useLogout } from '@/features/auth/hooks/use-auth'
import { useCartCount } from '@/features/cart'
import { APP_NAME } from '@/lib/brand'
import { cn } from '@/lib/cn'
import { ThemeToggle } from '@/app/theme-toggle'

/** Enlaces principales de la tienda, siempre en la barra superior. */
const useNavItems = () => {
  const { isAuthenticated, isAdmin } = useAuth()

  const items = [
    { to: '/', label: 'Inicio', icon: Store, end: true },
    { to: '/products', label: 'Catálogo', icon: ShoppingBag, end: false },
    { to: '/cart', label: 'Carrito', icon: ShoppingCart, end: false },
  ]

  if (isAuthenticated) {
    items.push({ to: '/orders', label: 'Pedidos', icon: PackageSearch, end: false })
  }
  if (isAdmin) {
    items.push({ to: '/admin', label: 'Admin', icon: LayoutDashboard, end: false })
  }

  return items
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'relative text-sm font-medium transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    isActive ? 'text-foreground' : 'text-muted-foreground',
    // Subrayado del enlace activo: hace visible la sección actual.
    isActive &&
      'after:absolute after:-bottom-1.5 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-accent',
  )

const SearchField = ({
  value,
  onChange,
  id,
  className,
}: {
  value: string
  onChange: (value: string) => void
  id: string
  className?: string
}) => (
  <div className={cn('relative w-full', className)}>
    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
    <Input
      id={id}
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder="Buscar productos"
      aria-label="Buscar productos"
      className="pl-9"
    />
  </div>
)

export const StoreHeader = () => {
  const navigate = useNavigate()
  const { isAuthenticated, user, isAdmin } = useAuth()
  const logout = useLogout()
  const cartCount = useCartCount()
  const [query, setQuery] = useState('')
  const [mobileQuery, setMobileQuery] = useState('')
  const navItems = useNavItems()

  const goToSearch = (term: string) => {
    const trimmed = term.trim()
    if (trimmed) navigate(`/products?q=${encodeURIComponent(trimmed)}`)
  }

  const onSearch = (event: FormEvent) => {
    event.preventDefault()
    goToSearch(query)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
      <Container className="flex h-16 items-center gap-4">
        <Link to="/" className="font-display text-xl font-semibold tracking-tight">
          {APP_NAME}
        </Link>

        {/* Navegación principal en la barra superior (antes repartida en el footer). */}
        <nav className="hidden items-center gap-6 md:flex" aria-label="Navegación principal">
          {navItems.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end} className={navLinkClass}>
              {label}
            </NavLink>
          ))}
        </nav>

        <form
          onSubmit={onSearch}
          role="search"
          className="ml-auto hidden max-w-xs flex-1 md:flex"
        >
          <SearchField
            id="header-search"
            value={query}
            onChange={setQuery}
          />
        </form>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <ThemeToggle />
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="relative"
            aria-label={`Carrito, ${cartCount} ${cartCount === 1 ? 'artículo' : 'artículos'}`}
          >
            <Link to="/cart">
              <ShoppingCart />
              {cartCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 flex size-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-foreground animate-pop">
                  {cartCount}
                </span>
              ) : null}
            </Link>
          </Button>

          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Cuenta">
                  <UserIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>{user?.name ?? 'Mi cuenta'}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/account">
                    <UserIcon />
                    Perfil
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/orders">
                    <PackageSearch />
                    Mis pedidos
                  </Link>
                </DropdownMenuItem>
                {isAdmin ? (
                  <DropdownMenuItem asChild>
                    <Link to="/admin">
                      <LayoutDashboard />
                      Administración
                    </Link>
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => logout.mutate()}
                  disabled={logout.isPending}
                >
                  <LogOut />
                  Cerrar sesión
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild size="sm">
              <Link to="/login">Iniciar sesión</Link>
            </Button>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Menú">
                <Menu />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <div className="p-1">
                <SearchField
                  id="mobile-search"
                  value={mobileQuery}
                  onChange={setMobileQuery}
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="mt-2 w-full"
                  onClick={() => goToSearch(mobileQuery)}
                >
                  <Search className="size-4" />
                  Buscar
                </Button>
              </div>
              <DropdownMenuSeparator />
              {navItems.map(({ to, label, icon: Icon }) => (
                <DropdownMenuItem key={to} asChild>
                  <Link to={to} className="flex items-center gap-2">
                    <Icon className="size-4" />
                    {label}
                  </Link>
                </DropdownMenuItem>
              ))}
              {isAuthenticated ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/account" className="flex items-center gap-2">
                      <UserIcon className="size-4" />
                      Perfil
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => logout.mutate()}
                    disabled={logout.isPending}
                  >
                    <LogOut className="size-4" />
                    Cerrar sesión
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/login" className="flex items-center gap-2">
                      <UserIcon className="size-4" />
                      Iniciar sesión
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/register" className="flex items-center gap-2">
                      <UserIcon className="size-4" />
                      Registrarse
                    </Link>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </Container>
    </header>
  )
}