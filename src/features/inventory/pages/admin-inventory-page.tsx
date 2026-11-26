import { useEffect, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { ErrorBox } from '@/components/common/error-box'
import { EmptyState } from '@/components/common/empty-state'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import { TBody, TD, TH, THead, TR, Table } from '@/components/ui/table'
import { useToast } from '@/components/ui/toast'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useCreateInventory, useAdjustStock, useInventories, useUpdateInventory, useDeleteInventory } from '../hooks/use-inventory'
import { useProducts } from '@/features/products'
import type { Inventory } from '../types'
import { ApiError } from '@/types'

const inventorySchema = z.object({
  productId: z.coerce.number().optional(),
  stock: z.coerce.number().int('Debe ser un entero').min(0, 'No puede ser negativo'),
  minStock: z.coerce.number().int('Debe ser un entero').min(0, 'No puede ser negativo'),
})

type InventoryForm = z.input<typeof inventorySchema>

export const AdminInventoryPage = () => {
  const { data: items, isLoading, isError, error, refetch } = useInventories()
  const adjust = useAdjustStock()
  const update = useUpdateInventory()
  const create = useCreateInventory()
  const remove = useDeleteInventory()
  const { data: products } = useProducts({ search: '', categoryId: null, minPrice: null, maxPrice: null, minRating: null, page: 0, limit: 200 })
  const { success, error: toastError } = useToast()

  const [dialog, setDialog] = useState<{ open: boolean; item: Inventory | null }>({ open: false, item: null })
  const [deleteTarget, setDeleteTarget] = useState<Inventory | null>(null)

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Inventario</h1>
          <p className="text-sm text-muted-foreground">Control de existencias por producto.</p>
        </div>
        <Button onClick={() => setDialog({ open: true, item: null })}>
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
        <EmptyState title="Sin inventario registrado" description="Crea el inventario de un producto para poder ajustar su stock." />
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
        state={dialog}
        products={products?.content ?? []}
        onClose={() => setDialog({ open: false, item: null })}
        onSubmit={async (values) => {
          try {
            if (dialog.item) {
              await update.mutateAsync({ id: dialog.item.id, body: { stock: Number(values.stock), minStock: Number(values.minStock) } })
              success('Inventario actualizado')
            } else {
              await create.mutateAsync({ productId: Number(values.productId), body: { stock: Number(values.stock), minStock: Number(values.minStock) } })
              success('Inventario creado')
            }
            setDialog({ open: false, item: null })
          } catch (err) {
            toastError('No se pudo guardar', err instanceof ApiError ? err.message : undefined)
          }
        }}
        loading={create.isPending || update.isPending}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`¿Eliminar el inventario de "${deleteTarget?.productName ?? ''}"?`}
        confirmLabel="Eliminar"
        destructive
        loading={remove.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return
          try {
            await remove.mutateAsync(deleteTarget.id)
            success('Inventario eliminado')
          } catch (err) {
            toastError('No se pudo eliminar', err instanceof ApiError ? err.message : undefined)
          } finally {
            setDeleteTarget(null)
          }
        }}
      />
    </div>
  )
}

interface InventoryDialogProps {
  state: { open: boolean; item: Inventory | null }
  products: { id: number; name: string }[]
  onClose: () => void
  onSubmit: (values: InventoryForm) => void
  loading: boolean
}

const InventoryDialog = ({ state, products, onClose, onSubmit, loading }: InventoryDialogProps) => {
  const form = useForm<InventoryForm>({
    resolver: zodResolver(inventorySchema),
    defaultValues: { productId: undefined, stock: 0, minStock: 0 },
  })
  const { item } = state
  const { register, handleSubmit, control, formState: { errors } } = form

  useEffect(() => {
    if (state.open) {
      form.reset({
        productId: item?.productId,
        stock: item?.stock ?? 0,
        minStock: item?.minStock ?? 0,
      })
    }
  }, [state.open, item, form])

  return (
    <Dialog open={state.open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{item ? 'Editar inventario' : 'Nuevo inventario'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {!item ? (
            <div className="space-y-1.5">
              <Label>Producto</Label>
              <Controller
                control={control}
                name="productId"
                render={({ field }) => (
                  <Select value={field.value !== undefined ? String(field.value) : ''} onValueChange={(v) => field.onChange(Number(v))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un producto" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.map((p) => (
                        <SelectItem key={p.id} value={String(p.id)}>
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          ) : null}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="inv-stock">Stock</Label>
              <Input id="inv-stock" type="number" min={0} {...register('stock')} />
              {errors.stock ? <p className="text-xs text-destructive">{errors.stock.message}</p> : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="inv-min">Mínimo</Label>
              <Input id="inv-min" type="number" min={0} {...register('minStock')} />
              {errors.minStock ? <p className="text-xs text-destructive">{errors.minStock.message}</p> : null}
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" loading={loading}>Guardar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}