import { useState } from 'react'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { ErrorBox } from '@/components/common/error-box'
import { EmptyState } from '@/components/common/empty-state'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import { TBody, TD, TH, THead, TR, Table } from '@/components/ui/table'
import { useToast } from '@/components/ui/toast'
import { InventoryDialog, type InventoryForm } from '../components/inventory-dialog'
import {
  useAdjustStock,
  useCreateInventory,
  useDeleteInventory,
  useInventories,
  useUpdateInventory,
} from '../hooks/use-inventory'
import { useProducts } from '@/features/products'
import { errorMessage } from '@/lib/error-message'
import type { Inventory } from '../types'

export const AdminInventoryPage = () => {
  const { data: items, isLoading, isError, error, refetch } = useInventories()
  const adjust = useAdjustStock()
  const update = useUpdateInventory()
  const create = useCreateInventory()
  const remove = useDeleteInventory()
  const { data: products } = useProducts({
    search: '',
    categoryId: null,
    minPrice: null,
    maxPrice: null,
    minRating: null,
    page: 0,
    limit: 200,
  })
  const { success, error: toastError } = useToast()

  const [editingItem, setEditingItem] = useState<Inventory | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Inventory | null>(null)

  const closeDialog = () => {
    setDialogOpen(false)
    setEditingItem(null)
  }

  const submitInventory = async (values: InventoryForm) => {
    const body = { stock: Number(values.stock), minStock: Number(values.minStock) }
    try {
      if (editingItem) {
        await update.mutateAsync({ id: editingItem.id, body })
        success('Inventario actualizado')
      } else {
        await create.mutateAsync({ productId: Number(values.productId), body })
        success('Inventario creado')
      }
      closeDialog()
    } catch (err) {
      toastError('No se pudo guardar', errorMessage(err, ''))
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await remove.mutateAsync(deleteTarget.id)
      success('Inventario eliminado')
    } catch (err) {
      toastError('No se pudo eliminar', errorMessage(err, ''))
    } finally {
      setDeleteTarget(null)
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Inventario</h1>
          <p className="text-sm text-muted-foreground">Control de existencias por producto.</p>
        </div>
        <Button
          onClick={() => {
            setEditingItem(null)
            setDialogOpen(true)
          }}
        >
          <Plus className="size-4" />
          Nuevo inventario
        </Button>
      </header>

      {isError ? (
        <ErrorBox error={error} onRetry={() => void refetch()} />
      ) : isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner label="Cargando inventario" />
        </div>
      ) : (items?.length ?? 0) === 0 ? (
        <EmptyState
          title="Sin inventario registrado"
          description="Crea el inventario de un producto para poder ajustar su stock."
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <Table>
            <THead>
              <TR>
                <TH>Producto</TH>
                <TH className="text-center">Stock</TH>
                <TH className="text-center">Mínimo</TH>
                <TH>Estado</TH>
                <TH className="text-right">Acciones</TH>
              </TR>
            </THead>
            <TBody>
              {items?.map((item) => (
                <TR key={item.id}>
                  <TD>
                    <span className="font-medium">{item.productName}</span>
                  </TD>
                  <TD className="text-center tabular-nums">{item.stock}</TD>
                  <TD className="text-center tabular-nums text-muted-foreground">{item.minStock}</TD>
                  <TD>
                    {item.lowStock ? <Badge variant="accent">Stock bajo</Badge> : <Badge variant="success">OK</Badge>}
                  </TD>
                  <TD>
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        className="size-8"
                        aria-label={`Reducir stock de ${item.productName}`}
                        disabled={adjust.isPending}
                        onClick={() => adjust.mutate({ productId: item.productId, delta: -1 })}
                      >
                        <Minus className="size-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="size-8"
                        aria-label={`Aumentar stock de ${item.productName}`}
                        disabled={adjust.isPending}
                        onClick={() => adjust.mutate({ productId: item.productId, delta: 1 })}
                      >
                        <Plus className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        aria-label={`Eliminar inventario de ${item.productName}`}
                        onClick={() => setDeleteTarget(item)}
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

      <InventoryDialog
        open={dialogOpen}
        item={editingItem}
        products={products?.content ?? []}
        onClose={closeDialog}
        onSubmit={submitInventory}
        loading={create.isPending || update.isPending}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`¿Eliminar el inventario de "${deleteTarget?.productName ?? ''}"?`}
        confirmLabel="Eliminar"
        destructive
        loading={remove.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  )
}