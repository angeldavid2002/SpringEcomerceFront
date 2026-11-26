import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Inventory } from '../types'

const inventorySchema = z.object({
  productId: z.coerce.number().optional(),
  stock: z.coerce.number().int('Debe ser un entero').min(0, 'No puede ser negativo'),
  minStock: z.coerce.number().int('Debe ser un entero').min(0, 'No puede ser negativo'),
})

export type InventoryForm = z.input<typeof inventorySchema>

interface InventoryDialogProps {
  open: boolean
  /** Inventario a editar; `null` crea uno nuevo. */
  item: Inventory | null
  products: { id: number; name: string }[]
  onClose: () => void
  onSubmit: (values: InventoryForm) => void
  loading: boolean
}

/** Diálogo de alta/edición del inventario de un producto. */
export const InventoryDialog = ({
  open,
  item,
  products,
  onClose,
  onSubmit,
  loading,
}: InventoryDialogProps) => {
  const form = useForm<InventoryForm>({
    resolver: zodResolver(inventorySchema),
    defaultValues: { productId: undefined, stock: 0, minStock: 0 },
  })
  const { register, handleSubmit, control, formState: { errors } } = form

  useEffect(() => {
    if (open) {
      form.reset({
        productId: item?.productId,
        stock: item?.stock ?? 0,
        minStock: item?.minStock ?? 0,
      })
    }
  }, [open, item, form])

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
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
                  <Select
                    value={field.value !== undefined ? String(field.value) : ''}
                    onValueChange={(value) => field.onChange(Number(value))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un producto" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.map((product) => (
                        <SelectItem key={product.id} value={String(product.id)}>
                          {product.name}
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
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" loading={loading}>
              Guardar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}