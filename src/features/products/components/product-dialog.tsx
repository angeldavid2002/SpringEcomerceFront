import { useEffect, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { FormField } from '@/components/common/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/components/ui/toast'
import { useCategories } from '@/features/categories'
import { useCreateProduct, useUpdateProduct } from '../hooks/use-products'
import { productSchema, type ProductFormValues } from '../schemas/product'
import type { Product } from '../types'
import { ApiError } from '@/types'

interface ProductDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product: Product | null
}

export const ProductDialog = ({ open, onOpenChange, product }: ProductDialogProps) => {
  const create = useCreateProduct()
  const update = useUpdateProduct()
  const { data: categories = [] } = useCategories()
  const { success, error: toastError } = useToast()
  const [active, setActive] = useState(product?.active ?? true)

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      description: '',
      price: undefined,
      imageUrl: '',
      categoryId: undefined,
      rating: undefined,
      active: true,
    },
  })

  useEffect(() => {
    if (!open) return
    setActive(product?.active ?? true)
    reset({
      name: product?.name ?? '',
      description: product?.description ?? '',
      price: product?.price,
      imageUrl: product?.imageUrl ?? '',
      categoryId: product?.categoryId ?? undefined,
      rating: product?.rating ?? undefined,
      active: product?.active ?? true,
    })
  }, [open, product, reset])

  const submit = handleSubmit(async (values) => {
    const base = {
      name: values.name,
      description: values.description || '',
      price: Number(values.price),
      imageUrl: values.imageUrl || undefined,
      categoryId: Number(values.categoryId),
      rating:
        values.rating === undefined || values.rating === ('' as unknown)
          ? undefined
          : Number(values.rating),
    }
    try {
      if (product) {
        await update.mutateAsync({ id: product.id, body: { ...base, active } })
        success('Producto actualizado', product.name)
      } else {
        await create.mutateAsync(base)
        success('Producto creado', base.name)
      }
      onOpenChange(false)
    } catch (err) {
      toastError('No se pudo guardar', err instanceof ApiError ? err.message : undefined)
    }
  })

  const loading = create.isPending || update.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{product ? 'Editar producto' : 'Nuevo producto'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <FormField label="Nombre" htmlFor="p-name" error={errors.name?.message} required>
            <Input id="p-name" aria-invalid={Boolean(errors.name)} {...register('name')} />
          </FormField>
          <FormField label="Descripción" htmlFor="p-description" error={errors.description?.message}>
            <Textarea id="p-description" rows={3} {...register('description')} />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Precio" htmlFor="p-price" error={errors.price?.message} required>
              <Input id="p-price" type="number" step="0.01" min={0} placeholder="0.00" aria-invalid={Boolean(errors.price)} {...register('price')} />
            </FormField>
            <FormField label="Rating (0–5)" htmlFor="p-rating" error={errors.rating?.message}>
              <Input id="p-rating" type="number" step="0.1" min={0} max={5} placeholder="0.0" {...register('rating')} />
            </FormField>
          </div>
          <FormField label="Categoría" htmlFor="p-category" error={errors.categoryId?.message} required>
            <Controller
              control={control}
              name="categoryId"
              render={({ field }) => (
                <Select
                  value={field.value !== undefined && field.value !== null ? String(field.value) : ''}
                  onValueChange={(value) => field.onChange(Number(value))}
                >
                  <SelectTrigger id="p-category" aria-label="Categoría">
                    <SelectValue placeholder="Selecciona una categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={String(category.id)}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>
          <FormField label="URL de imagen" htmlFor="p-image" error={errors.imageUrl?.message} hint="Opcional. Si no la indicas se mostrará un marcador.">
            <Input id="p-image" type="url" placeholder="https://…" {...register('imageUrl')} />
          </FormField>
          {product ? (
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <Label htmlFor="p-active">Producto activo</Label>
              <Switch id="p-active" checked={active} onCheckedChange={setActive} />
            </div>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" loading={loading}>
              {product ? 'Guardar cambios' : 'Crear producto'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}