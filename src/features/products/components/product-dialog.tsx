import { useEffect, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ImageOff, Trash2, Upload } from 'lucide-react'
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
import { useToast } from '@/components/ui/toast'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useCategories } from '@/features/categories'
import { productSchema, type ProductFormValues } from '../schemas/product'
import { errorMessage } from '@/lib/error-message'
import type { Product } from '../types'
import { useRemoveProductImage } from '../hooks/use-products'
import { saveProductErrorMessage, useSaveProduct } from '../hooks/use-save-product'

/** Límites del backend (application.properties: app.storage.b2). */
export const IMAGE_MAX_BYTES = 5 * 1024 * 1024
export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/gif'

/** Valores de `imageUrl` que no se pueden usar como imagen real. */
const isUsableImageUrl = (url: string) => /^https?:\/\//i.test(url)

/** Detecta URLs firmadas (presigned) para no recargarlas en el formulario. */
const isPresignedUrl = (url: string) =>
  isUsableImageUrl(url) && /[?&](X-Amz-|x-amz-|Authorization=)/i.test(url)

interface ProductDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product: Product | null
}

export const ProductDialog = ({ open, onOpenChange, product }: ProductDialogProps) => {
  const saveProduct = useSaveProduct()
  const removeImage = useRemoveProductImage()
  const { data: categories = [] } = useCategories()
  const { success, error: toastError } = useToast()
  const [active, setActive] = useState(product?.active ?? true)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)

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
    setImageFile(null)
    setPreview(null)
    reset({
      name: product?.name ?? '',
      description: product?.description ?? '',
      price: product?.price,
      // Una URL firmada caduca: no se rellena, se muestra como imagen actual.
      imageUrl:
        product?.imageUrl && isUsableImageUrl(product.imageUrl) && !isPresignedUrl(product.imageUrl)
          ? product.imageUrl
          : '',
      categoryId: product?.categoryId ?? undefined,
      rating: product?.rating ?? undefined,
      active: product?.active ?? true,
    })
  }, [open, product, reset])

  useEffect(() => {
    if (!imageFile) return
    const url = URL.createObjectURL(imageFile)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [imageFile])

  const pickImage = (file: File | null) => {
    if (!file) return
    if (!IMAGE_ACCEPT.split(',').includes(file.type)) {
      toastError('Formato no admitido', 'Usa JPEG, PNG, WEBP o GIF.')
      return
    }
    if (file.size > IMAGE_MAX_BYTES) {
      toastError('Imagen demasiado grande', 'El tamaño máximo es 5 MB.')
      return
    }
    setImageFile(file)
  }

  const submit = handleSubmit(async (values) => {
    try {
      await saveProduct.mutateAsync({ product, values, imageFile })
      success(product ? 'Producto actualizado' : 'Producto creado', values.name)
      onOpenChange(false)
    } catch (err) {
      toastError('No se pudo guardar', saveProductErrorMessage(err))
    }
  })

  const handleRemoveImage = async () => {
    if (!product) return
    try {
      await removeImage.mutateAsync(product.id)
      setImageFile(null)
      setPreview(null)
      success('Imagen eliminada', product.name)
    } catch (err) {
      toastError('No se pudo eliminar la imagen', errorMessage(err, ''))
    }
  }

  const loading = saveProduct.isPending || removeImage.isPending
  const currentImage =
    preview ?? (product?.imageUrl && isUsableImageUrl(product.imageUrl) ? product.imageUrl : null)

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
            <FormField label="Rating (0–5)" htmlFor="p-rating" error={errors.rating?.message} hint=" Solo se aplica si no subes una imagen nueva.">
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

          {/* Imagen: archivo al bucket o URL externa de emergencia. */}
          <div className="space-y-2 rounded-lg border border-border p-3">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="p-image-file">Imagen del producto</Label>
              {product ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={handleRemoveImage}
                  disabled={loading}
                >
                  <Trash2 className="size-4" />
                  Quitar imagen
                </Button>
              ) : null}
            </div>

            <div className="flex items-center gap-3">
              <div className="size-16 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                {currentImage ? (
                  <img src={currentImage} alt="" className="size-full object-cover" />
                ) : (
                  <div className="flex size-full items-center justify-center text-muted-foreground">
                    <ImageOff className="size-5" aria-hidden />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <Input
                  id="p-image-file"
                  type="file"
                  accept={IMAGE_ACCEPT}
                  className="text-sm"
                  onChange={(event) => pickImage(event.target.files?.[0] ?? null)}
                />
                <p className="text-xs text-muted-foreground">
                  JPEG, PNG, WEBP o GIF. Máximo 5 MB.
                </p>
              </div>
            </div>
            {imageFile ? (
              <p className="flex items-center gap-1.5 text-xs text-accent-foreground">
                <Upload className="size-3.5" />
                {imageFile.name}
              </p>
            ) : null}
          </div>

          <FormField
            label="URL de imagen"
            htmlFor="p-image"
            error={errors.imageUrl?.message}
            hint="Opcional. Solo si no subes archivo."
          >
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