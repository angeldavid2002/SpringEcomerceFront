import { useEffect, useState, type FormEvent } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Category } from '@/features/categories'
import type { ProductFilters as ProductFiltersState } from '../types'

interface ProductFiltersProps {
  filters: ProductFiltersState
  categories: Category[]
  onChange: (patch: Partial<ProductFiltersState>) => void
  onReset: () => void
}

/** Barra de filtros del catálogo. La búsqueda se aplica al enviar. */
export const ProductFilters = ({
  filters,
  categories,
  onChange,
  onReset,
}: ProductFiltersProps) => {
  const [searchInput, setSearchInput] = useState(filters.search)

  useEffect(() => {
    setSearchInput(filters.search)
  }, [filters.search])

  const submitSearch = (event: FormEvent) => {
    event.preventDefault()
    onChange({ search: searchInput.trim() })
  }

  const hasFilters =
    Boolean(filters.search) ||
    filters.categoryId !== null ||
    filters.minPrice !== null ||
    filters.maxPrice !== null ||
    filters.minRating !== null

  return (
    <form
      onSubmit={submitSearch}
      className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1.5">
          <Label htmlFor="filter-search">Buscar</Label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="filter-search"
              type="search"
              placeholder="Nombre del producto"
              className="pl-9"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Categoría</Label>
          <Select
            value={filters.categoryId ? String(filters.categoryId) : 'all'}
            onValueChange={(value) =>
              onChange({ categoryId: value === 'all' ? null : Number(value) })
            }
          >
            <SelectTrigger aria-label="Filtrar por categoría">
              <SelectValue placeholder="Todas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las categorías</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={String(category.id)}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Precio</Label>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              inputMode="decimal"
              min={0}
              placeholder="Mín"
              aria-label="Precio mínimo"
              value={filters.minPrice ?? ''}
              onChange={(e) =>
                onChange({ minPrice: e.target.value === '' ? null : Number(e.target.value) })
              }
            />
            <span className="text-muted-foreground">–</span>
            <Input
              type="number"
              inputMode="decimal"
              min={0}
              placeholder="Máx"
              aria-label="Precio máximo"
              value={filters.maxPrice ?? ''}
              onChange={(e) =>
                onChange({ maxPrice: e.target.value === '' ? null : Number(e.target.value) })
              }
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Rating mínimo</Label>
          <Select
            value={filters.minRating !== null ? String(filters.minRating) : 'any'}
            onValueChange={(value) =>
              onChange({ minRating: value === 'any' ? null : Number(value) })
            }
          >
            <SelectTrigger aria-label="Filtrar por rating">
              <SelectValue placeholder="Cualquiera" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Cualquiera</SelectItem>
              {[1, 2, 3, 4].map((r) => (
                <SelectItem key={r} value={String(r)}>
                  {r} ★ o más
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button type="submit" variant="secondary" size="sm">
          <SlidersHorizontal className="size-4" />
          Aplicar búsqueda
        </Button>
        {hasFilters ? (
          <Button type="button" variant="ghost" size="sm" onClick={onReset}>
            <X className="size-4" />
            Limpiar filtros
          </Button>
        ) : null}
      </div>
    </form>
  )
}