import { useState, type FormEvent } from 'react'
import { Link, NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  LogOut,
  PackageSearch,
  ShoppingCart,
  User as UserIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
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
import { ThemeToggle } from '@/app/theme-toggle'
import {
  SearchField,
  StoreMobileMenu,
  StoreMobileMenuTrigger,
} from './store-nav'
import { navLinkClass, useProductSearch, useStoreNavItems } from './store-nav-items'

export const StoreHeader = () => {
  const { isAuthenticated, user, isAdmin } = useAuth()
  const logout = useLogout()
  const cartCount = useCartCount()
  const goToSearch = useProductSearch()
  const navItems = useStoreNavItems()
  const [query, setQuery] = useState('')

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
          <SearchField id="header-search" value={query} onChange={setQuery} />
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
            <AccountMenu name={user?.name ?? 'Mi cuenta'} isAdmin={isAdmin} onLogout={() => logout.mutate()} logoutPending={logout.isPending} />
          ) : (
            <Button asChild size="sm">
              <Link to="/login">Iniciar sesión</Link>
            </Button>
          )}

          <DropdownMenu>
            <StoreMobileMenuTrigger />
            <StoreMobileMenu />
          </DropdownMenu>
        </div>
      </Container>
    </header>
  )
}

interface AccountMenuProps {
  name: string
  isAdmin: boolean
  onLogout: () => void
  logoutPending: boolean
}

/** Menú de cuenta: perfil, pedidos, administración y cierre de sesión. */
const AccountMenu = ({ name, isAdmin, onLogout, logoutPending }: AccountMenuProps) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant="ghost" size="icon" aria-label="Cuenta">
        <UserIcon />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuLabel>{name}</DropdownMenuLabel>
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
      <DropdownMenuItem variant="destructive" onClick={onLogout} disabled={logoutPending}>
        <LogOut />
        Cerrar sesión
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
)