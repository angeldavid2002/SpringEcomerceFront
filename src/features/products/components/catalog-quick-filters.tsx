import { Star, Tags, X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { formatMoney } from '@/lib/format'
import type { ProductFilters } from '../types'

interface CatalogQuickFiltersProps {
  filters: ProductFilters
  onChange: (patch: Partial<Omit<ProductFilters, 'limit'>>) => void
  onReset: () => void
}

interface QuickFilter {
  id: string
  label: string
  icon: typeof Star
  active: boolean
  apply: () => void
}

const AFFORDABLE_LIMIT = 500

/**
 * Chips de filtrado rápido sobre los resultados (patrón Etsy). Todo se aplica
 * al instante y se sincroniza con la URL a través del mismo `onChange` del
 * panel de filtros; los chips reflejan el estado real de los filtros activos.
 */
export const CatalogQuickFilters = ({
  filters,
  onChange,
  onReset,
}: CatalogQuickFiltersProps) => {
  const chip = (active: boolean) =>
    cn(
      'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
      active
        ? 'border-transparent bg-accent text-accent-foreground'
        : 'border-border bg-card text-muted-foreground hover:border-accent hover:text-foreground',
    )

  const quickFilters: QuickFilter[] = [
    {
      id: 'top-rated',
      label: 'Mejor valorados',
      icon: Star,
      active: filters.minRating === 4,
      apply: () => onChange({ minRating: filters.minRating === 4 ? null : 4 }),
    },
    {
      id: 'under-500',
      label: `Hasta ${formatMoney(AFFORDABLE_LIMIT)}`,
      icon: Tags,
      active: filters.maxPrice === AFFORDABLE_LIMIT && filters.minPrice === null,
      apply: () =>
        onChange(
          filters.maxPrice === AFFORDABLE_LIMIT
            ? { maxPrice: null }
            : { minPrice: null, maxPrice: AFFORDABLE_LIMIT },
        ),
    },
  ]

  const hasActive = quickFilters.some((filter) => filter.active)

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs text-muted-foreground">Filtros rápidos:</span>
      {quickFilters.map(({ id, label, icon: Icon, active, apply }) => (
        <button
          key={id}
          type="button"
          onClick={apply}
          aria-pressed={active}
          className={chip(active)}
        >
          <Icon className="size-3.5" aria-hidden />
          {label}
        </button>
      ))}
      {hasActive ? (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:underline"
        >
          <X className="size-3.5" aria-hidden />
          Limpiar todo
        </button>
      ) : null}
    </div>
  )
}