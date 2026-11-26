import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { LogOut, Menu, Search, User as UserIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuth, useLogout } from '@/features/auth/hooks/use-auth'
import { cn } from '@/lib/cn'
import { useProductSearch, useStoreNavItems } from './store-nav-items'

interface SearchFieldProps {
  value: string
  onChange: (value: string) => void
  id: string
  className?: string
}

export const SearchField = ({ value, onChange, id, className }: SearchFieldProps) => (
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

/** Menú hamburguesa: buscador + navegación + acciones de cuenta. */
export const StoreMobileMenu = () => {
  const { isAuthenticated } = useAuth()
  const logout = useLogout()
  const navItems = useStoreNavItems()
  const goToSearch = useProductSearch()
  const [query, setQuery] = useState('')

  const submit = (event: FormEvent) => {
    event.preventDefault()
    goToSearch(query)
  }

  return (
    <DropdownMenuContent align="end" className="w-56">
      <form onSubmit={submit} className="p-1" role="search">
        <SearchField id="mobile-search" value={query} onChange={setQuery} />
        <Button type="submit" variant="secondary" size="sm" className="mt-2 w-full">
          <Search className="size-4" />
          Buscar
        </Button>
      </form>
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
  )
}

/** Disparador del menú móvil (visible por debajo de `md`). */
export const StoreMobileMenuTrigger = () => (
  <DropdownMenuTrigger asChild>
    <Button variant="ghost" size="icon" className="md:hidden" aria-label="Menú">
      <Menu />
    </Button>
  </DropdownMenuTrigger>
)