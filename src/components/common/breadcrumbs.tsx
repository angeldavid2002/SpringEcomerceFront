import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/cn'

interface BreadcrumbItem {
  label: string
  /** Sin `to` (o siendo el último) el nivel se marca como página actual. */
  to?: string
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[]
  className?: string
}

/**
 * Ruta de navegación visible: indica en qué sección de la tienda está el
 * usuario y permite volver a los niveles superiores.
 */
export const Breadcrumbs = ({ items, className }: BreadcrumbsProps) => {
  if (items.length === 0) return null

  return (
    <nav aria-label="Ruta de navegación" className={cn('min-w-0', className)}>
      <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          const isLink = Boolean(item.to) && !isLast

          return (
            <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-1">
              {isLink ? (
                <Link
                  to={item.to as string}
                  className="truncate rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current="page"
                  className="truncate font-medium text-foreground"
                >
                  {item.label}
                </span>
              )}
              {!isLast ? (
                <ChevronRight className="size-3.5 shrink-0 text-muted-foreground/70" />
              ) : null}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}