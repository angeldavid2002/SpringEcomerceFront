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
import { ImageUploadField } from '@/components/common/image-upload-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { isUsableImageUrl } from '@/lib/product-image-url'
import { categorySchema, type CategoryFormValues } from '../schemas/category'
import type { Category } from '../types'

interface CategoryDialogProps {
  state: { open: boolean; category: Category | null }
  onClose: () => void
  onSubmit: (values: CategoryFormValues, imageFile: File | null) => void | Promise<void>
  onRemoveImage: (id: number) => void | Promise<void>
  loading: boolean
}

export const CategoryDialog = ({
  state,
  onClose,
  onSubmit,
  onRemoveImage,
  loading,
}: CategoryDialogProps) => {
  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', description: '', active: true },
  })
  const { category } = state
  const { register, handleSubmit, formState: { errors } } = form
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)

  useEffect(() => {
    if (state.open) {
      form.reset({
        name: category?.name ?? '',
        description: category?.description ?? '',
        active: category?.active ?? true,
      })
      setImageFile(null)
      setPreview(null)
    }
  }, [state.open, category, form])

  useEffect(() => {
    if (!imageFile) return
    const url = URL.createObjectURL(imageFile)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [imageFile])

  // La URL firmada caduca: se muestra como imagen actual, nunca se reenvía.
  const currentImage =
    preview ?? (isUsableImageUrl(category?.imageUrl) ? category.imageUrl : null)

  return (
    <Dialog open={state.open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{category ? 'Editar categoría' : 'Nueva categoría'}</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={handleSubmit((values) => onSubmit(values, imageFile))}
          className="space-y-4"
          noValidate
        >
          <FormField label="Nombre" htmlFor="c-name" error={errors.name?.message} required>
            <Input id="c-name" aria-invalid={Boolean(errors.name)} {...register('name')} />
          </FormField>
          <FormField label="Descripción" htmlFor="c-description" error={errors.description?.message}>
            <Textarea id="c-description" rows={3} {...register('description')} />
          </FormField>

          {/* La clave re-monta el campo al abrir el diálogo: olvida el archivo previo. */}
          <ImageUploadField
            key={category?.id ?? 'new'}
            id="c-image-file"
            label="Imagen de la categoría"
            currentImage={currentImage}
            onFileChange={setImageFile}
            onRemove={category ? () => void onRemoveImage(category.id) : undefined}
            removeDisabled={loading}
          />

          {category ? (
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <Label htmlFor="c-active">Categoría activa</Label>
              <Controller
                control={form.control}
                name="active"
                render={({ field }) => (
                  <Switch id="c-active" checked={field.value} onCheckedChange={field.onChange} />
                )}
              />
            </div>
          ) : null}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" loading={loading}>
              {category ? 'Guardar' : 'Crear'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}