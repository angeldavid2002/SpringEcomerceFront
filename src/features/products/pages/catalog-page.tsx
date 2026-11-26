import { useSearchParams } from 'react-router-dom'
import { Info } from 'lucide-react'
import { Container } from '@/components/common/container'
import { Pagination } from '@/components/common/pagination'
import { ErrorBox } from '@/components/common/error-box'
import { ProductFilters } from '../components/product-filters'
import { ProductGrid } from '../components/product-grid'
import { useProducts } from '../hooks/use-products'
import { useCategories } from '@/features/categories'
import type { ProductFilters as ProductFiltersState } from '../types'

const numParam = (value: string | null) =>
  value !== null && value !== '' && !Number.isNaN(Number(value)) ? Number(value) : null

export const CatalogPage = () => {
  const [params, setParams] = useSearchParams()

  const filters: ProductFiltersState = {
    search: params.get('q') ?? '',
    categoryId: numParam(params.get('category')),
    minPrice: numParam(params.get('minPrice')),
    maxPrice: numParam(params.get('maxPrice')),
    minRating: numParam(params.get('rating')),
    page: numParam(params.get('page')) ?? 0,
    limit: 20,
  }

  const { data, isLoading, isError, error, refetch } = useProducts(filters)
  const { data: categories = [] } = useCategories()

  const apply = (patch: Partial<ProductFiltersState>) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === undefined || value === '') next.delete(key)
      else next.set(key, String(value))
    }
    if (!('page' in patch)) next.delete('page')
    setParams(next)
  }

  const reset = () =>
    setParams(new URLSearchParams())

  const contextualFilterActive = Boolean(filters.search) || filters.categoryId !== null

  return (
    <Container className="space-y-6 py-8">
      <header className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-widest text-accent-foreground">
          Catálogo
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">Explora la tienda</h1>
        <p className="text-sm text-muted-foreground">
          {data ? `${data.totalElements} producto(s) disponibles` : 'Cargando catálogo…'}
        </p>
      </header>

      <ProductFilters filters={filters} categories={categories} onChange={apply} onReset={reset} />

      {contextualFilterActive ? (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Info className="size-3.5 shrink-0" />
          Los filtros de precio y rating se aplican sobre el catálogo completo.
        </p>
      ) : null}

      {isError ? (
        <ErrorBox error={error} onRetry={() => void refetch()} />
      ) : (
        <ProductGrid products={data?.content ?? []} loading={isLoading} />
      )}

      {data && data.totalPages > 1 ? (
        <Pagination
          page={data.number}
          totalPages={data.totalPages}
          onPageChange={(page) => apply({ page })}
        />
      ) : null}
    </Container>
  )
}