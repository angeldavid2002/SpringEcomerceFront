import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Plus, Power, Search, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { ErrorBox } from '@/components/common/error-box'
import { EmptyState } from '@/components/common/empty-state'
import { Pagination } from '@/components/common/pagination'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import { ActiveBadge, StockBadge } from '@/components/common/status-badge'
import { Rating } from '@/components/common/rating'
import { TBody, TD, TH, THead, TR, Table } from '@/components/ui/table'
import { useToast } from '@/components/ui/toast'
import { ProductDialog } from '../components/product-dialog'
import {
  useDeactivateProduct,
  useDeleteProduct,
  useProducts,
} from '../hooks/use-products'
import type { Product, ProductFilters } from '../types'
import { formatMoney } from '@/lib/format'
import { errorMessage } from '@/lib/error-message'

const initialFilters: ProductFilters = {
  search: '',
  categoryId: null,
  minPrice: null,
  maxPrice: null,
  minRating: null,
  page: 0,
  limit: 10,
}

export const AdminProductsPage = () => {
  const [filters, setFilters] = useState<ProductFilters>(initialFilters)
  const [searchInput, setSearchInput] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null)

  const { data, isLoading, isError, error, refetch, isFetching } = useProducts(filters)
  const deactivate = useDeactivateProduct()
  const remove = useDeleteProduct()
  const { error: toastError } = useToast()

  const openNewProduct = () => {
    setEditingId(null)
    setDialogOpen(true)
  }

  const applySearch = (event: FormEvent) => {
    event.preventDefault()
    setFilters((f) => ({ ...f, search: searchInput.trim(), page: 0 }))
  }

  const products = data?.content ?? []

  // El producto en edición se deriva de la lista: así el diálogo refleja los
  // cambios que llegan del servidor (imagen subida o borrada) sin quedarse
  // con una copia obsoleta.
  const editingProduct =
    editingId === null ? null : (products.find((p) => p.id === editingId) ?? null)

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Productos</h1>
          <p className="text-sm text-muted-foreground">
            {data ? `${data.totalElements} producto(s) en total` : 'Cargando…'}
          </p>
        </div>
        <Button onClick={openNewProduct}>
          <Plus className="size-4" />
          Nuevo producto
        </Button>
      </header>

      <form onSubmit={applySearch} className="flex max-w-sm items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Buscar por nombre"
            aria-label="Buscar producto"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
        <Button type="submit" variant="secondary">
          Buscar
        </Button>
      </form>

      {isFetching ? <span className="sr-only">Actualizando</span> : null}

      {isError ? (
        <ErrorBox error={error} onRetry={() => void refetch()} />
      ) : isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner label="Cargando productos" />
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          title="Sin productos"
          description="Crea el primer producto del catálogo."
          action={
            <Button className="mt-2" onClick={openNewProduct}>
              <Plus className="size-4" />
              Nuevo producto
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <Table>
            <THead>
              <TR>
                <TH>Producto</TH>
                <TH className="text-right">Precio</TH>
                <TH>Stock</TH>
                <TH>Rating</TH>
                <TH>Estado</TH>
                <TH className="text-right">Acciones</TH>
              </TR>
            </THead>
            <TBody>
              {products.map((product) => (
                <TR key={product.id}>
                  <TD>
                    <div className="flex flex-col">
                      <Link to={`/products/${product.id}`} className="font-medium hover:underline">
                        {product.name}
                      </Link>
                      <span className="text-xs text-muted-foreground">
                        {product.categoryName ?? 'Sin categoría'}
                      </span>
                    </div>
                  </TD>
                  <TD className="text-right tabular-nums">{formatMoney(product.price)}</TD>
                  <TD>
                    <StockBadge stock={product.stock} available={product.available} />
                  </TD>
                  <TD>
                    <Rating value={product.rating} showValue />
                  </TD>
                  <TD>
                    <ActiveBadge active={product.active} />
                  </TD>
                  <TD>
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        aria-label="Editar producto"
                        onClick={() => {
                          setEditingId(product.id)
                          setDialogOpen(true)
                          setDialogOpen(true)
                        }}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        aria-label={product.active ? 'Desactivar producto' : 'Ya está inactivo'}
                        disabled={!product.active || deactivate.isPending}
                        onClick={() => deactivate.mutate(product.id)}
                      >
                        <Power className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        aria-label="Eliminar producto"
                        onClick={() => setDeleteTarget(product)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </div>
      )}

      {data && data.totalPages > 1 ? (
        <Pagination
          page={data.number}
          totalPages={data.totalPages}
          onPageChange={(page) => setFilters((f) => ({ ...f, page }))}
        />
      ) : null}

      <ProductDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) setEditingId(null)
        }}
        product={editingProduct}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`¿Eliminar "${deleteTarget?.name ?? ''}"?`}
        description="Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        destructive
        loading={remove.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return
          try {
            await remove.mutateAsync(deleteTarget.id)
          } catch (err) {
            toastError('No se pudo eliminar', errorMessage(err, ''))
          } finally {
            setDeleteTarget(null)
          }
        }}
      />
    </div>
  )
}