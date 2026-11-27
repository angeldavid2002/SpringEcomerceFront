import { PackageOpen } from 'lucide-react'
import { EmptyState } from '@/components/common/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { ProductCard } from './product-card'
import type { Product } from '../types'

interface ProductGridProps {
  products: Product[]
  loading: boolean
}

const ProductCardSkeleton = () => (
  <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
    <Skeleton className="aspect-square w-full" />
    <Skeleton className="h-3 w-1/3" />
    <Skeleton className="h-4 w-3/4" />
    <div className="flex items-center justify-between">
      <Skeleton className="h-6 w-20" />
      <Skeleton className="size-10 rounded-lg" />
    </div>
    <Skeleton className="h-5 w-16 rounded-full" />
  </div>
)

export const ProductGrid = ({ products, loading }: ProductGridProps) => {
  if (loading) {
    return (
      <div
        className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
        role="status"
        aria-busy="true"
      >
        <span className="sr-only">Cargando productos…</span>
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <EmptyState
        icon={<PackageOpen className="size-6" />}
        title="No encontramos productos"
        description="Prueba a ajustar los filtros o la búsqueda."
      />
    )
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}