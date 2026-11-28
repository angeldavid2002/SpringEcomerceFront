import { useEffect, useState } from 'react'
import { ImageOff, Pencil, Plus, Trash2, Upload } from 'lucide-react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Spinner } from '@/components/ui/spinner'
import { ErrorBox } from '@/components/common/error-box'
import { EmptyState } from '@/components/common/empty-state'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import { ActiveBadge } from '@/components/common/status-badge'
import { TBody, TD, TH, THead, TR, Table } from '@/components/ui/table'
import { FormField } from '@/components/common/form-field'
import { useToast } from '@/components/ui/toast'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  useAllCategories,
  useRemoveCategoryImage,
  useDeleteCategory,
} from '../hooks/use-categories'
import { useSaveCategory } from '../hooks/use-save-category'
import { isUsableImageUrl } from '@/lib/product-image-url'
import { errorMessage } from '@/lib/error-message'
import { categorySchema, type CategoryFormValues } from '../schemas/category'
import type { Category } from '../types'

/** Límites del backend (application.properties: app.storage.b2). */
const IMAGE_MAX_BYTES = 5 * 1024 * 1024
const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/gif'

export const AdminCategoriesPage = () => {
  const { data: categories, isLoading, isError, error, refetch } = useAllCategories()
  const saveCategory = useSaveCategory()
  const removeImage = useRemoveCategoryImage()
  const remove = useDeleteCategory()
  const { success, error: toastError } = useToast()

  const [dialog, setDialog] = useState<{ open: boolean; category: Category | null }>({
    open: false,
    category: null,
  })
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null)

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Categorías</h1>
          <p className="text-sm text-muted-foreground">Organiza el catálogo por categorías.</p>
        </div>
        <Button onClick={() => setDialog({ open: true, category: null })}>
          <Plus className="size-4" />
          Nueva categoría
        </Button>
      </header>

      {isError ? (
        <ErrorBox error={error} onRetry={() => void refetch()} />
      ) : isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner label="Cargando categorías" />
        </div>
      ) : (categories?.length ?? 0) === 0 ? (
        <EmptyState title="Sin categorías" description="Crea la primera categoría." />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <Table>
            <THead>
              <TR>
                <TH>Imagen</TH>
                <TH>Nombre</TH>
                <TH>Descripción</TH>
                <TH>Estado</TH>
                <TH className="text-right">Acciones</TH>
              </TR>
            </THead>
            <TBody>
              {categories?.map((category) => (
                <TR key={category.id}>
                  <TD>
                    <div className="size-10 overflow-hidden rounded-md border border-border bg-muted">
                      {isUsableImageUrl(category.imageUrl) ? (
                        <img
                          src={category.imageUrl}
                          alt=""
                          loading="lazy"
                          className="size-full object-cover"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center text-muted-foreground">
                          <ImageOff className="size-4" aria-hidden />
                        </div>
                      )}
                    </div>
                  </TD>
                  <TD className="font-medium">{category.name}</TD>
                  <TD className="text-muted-foreground">{category.description || '—'}</TD>
                  <TD>
                    <ActiveBadge active={category.active} />
                  </TD>
                  <TD>
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        aria-label="Editar categoría"
                        onClick={() => setDialog({ open: true, category })}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        aria-label="Eliminar categoría"
                        onClick={() => setDeleteTarget(category)}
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

      <CategoryDialog
        state={dialog}
        onClose={() => setDialog({ open: false, category: null })}
        onSubmit={async (values, imageFile) => {
          try {
            await saveCategory.mutateAsync({
              category: dialog.category,
              values,
              imageFile,
            })
            success(dialog.category ? 'Categoría actualizada' : 'Categoría creada', values.name)
            setDialog({ open: false, category: null })
          } catch (err) {
            toastError('No se pudo guardar', errorMessage(err, ''))
          }
        }}
        onRemoveImage={async (id) => {
          try {
            await removeImage.mutateAsync(id)
            success('Imagen eliminada')
          } catch (err) {
            toastError('No se pudo eliminar la imagen', errorMessage(err, ''))
          }
        }}
        loading={saveCategory.isPending || removeImage.isPending}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`¿Eliminar "${deleteTarget?.name ?? ''}"?`}
        description="Los productos de esta categoría podrían quedar sin clasificar."
        confirmLabel="Eliminar"
        destructive
        loading={remove.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return
          try {
            await remove.mutateAsync(deleteTarget.id)
            success('Categoría eliminada')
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

interface CategoryDialogProps {
  state: { open: boolean; category: Category | null }
  onClose: () => void
  onSubmit: (values: CategoryFormValues, imageFile: File | null) => void | Promise<void>
  onRemoveImage: (id: number) => void | Promise<void>
  loading: boolean
}

const CategoryDialog = ({ state, onClose, onSubmit, onRemoveImage, loading }: CategoryDialogProps) => {
  const { error: toastError } = useToast()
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

  // La URL firmada caduca: se muestra como imagen actual, nunca se reenvía.
  const currentImage = preview ?? (isUsableImageUrl(category?.imageUrl) ? category.imageUrl : null)

  return (
    <Dialog open={state.open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{category ? 'Editar categoría' : 'Nueva categoría'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit((values) => onSubmit(values, imageFile))} className="space-y-4" noValidate>
          <FormField label="Nombre" htmlFor="c-name" error={errors.name?.message} required>
            <Input id="c-name" aria-invalid={Boolean(errors.name)} {...register('name')} />
          </FormField>
          <FormField label="Descripción" htmlFor="c-description" error={errors.description?.message}>
            <Textarea id="c-description" rows={3} {...register('description')} />
          </FormField>

          {/* Imagen: se sube al bucket por multipart al guardar. */}
          <div className="space-y-2 rounded-lg border border-border p-3">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="c-image-file">Imagen de la categoría</Label>
              {category ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => void onRemoveImage(category.id)}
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
                  id="c-image-file"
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