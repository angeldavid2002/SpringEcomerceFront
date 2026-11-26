import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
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
import { useAllCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from '../hooks/use-categories'
import type { Category } from '../types'
import { ApiError } from '@/types'

const categorySchema = z.object({
  name: z.string().min(1, 'El nombre es obligatorio').max(255),
  description: z.string().max(255).optional().or(z.literal('')),
  active: z.boolean(),
})

type CategoryForm = z.infer<typeof categorySchema>

export const AdminCategoriesPage = () => {
  const { data: categories, isLoading, isError, error, refetch } = useAllCategories()
  const create = useCreateCategory()
  const update = useUpdateCategory()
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
                <TH>Nombre</TH>
                <TH>Descripción</TH>
                <TH>Estado</TH>
                <TH className="text-right">Acciones</TH>
              </TR>
            </THead>
            <TBody>
              {categories?.map((category) => (
                <TR key={category.id}>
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
        onSubmit={async (values) => {
          try {
            if (dialog.category) {
              await update.mutateAsync({
                id: dialog.category.id,
                body: { name: values.name, description: values.description || '', active: values.active },
              })
              success('Categoría actualizada')
            } else {
              await create.mutateAsync({ name: values.name, description: values.description || '' })
              success('Categoría creada')
            }
            setDialog({ open: false, category: null })
          } catch (err) {
            toastError('No se pudo guardar', err instanceof ApiError ? err.message : undefined)
          }
        }}
        loading={create.isPending || update.isPending}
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
            toastError('No se pudo eliminar', err instanceof ApiError ? err.message : undefined)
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
  onSubmit: (values: CategoryForm) => void
  loading: boolean
}

const CategoryDialog = ({ state, onClose, onSubmit, loading }: CategoryDialogProps) => {
  const form = useForm<CategoryForm>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', description: '', active: true },
  })
  const { category } = state
  const { register, handleSubmit, formState: { errors } } = form

  useEffect(() => {
    if (state.open) {
      form.reset({
        name: category?.name ?? '',
        description: category?.description ?? '',
        active: category?.active ?? true,
      })
    }
  }, [state.open, category, form])

  return (
    <Dialog open={state.open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{category ? 'Editar categoría' : 'Nueva categoría'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <FormField label="Nombre" htmlFor="c-name" error={errors.name?.message} required>
            <Input id="c-name" aria-invalid={Boolean(errors.name)} {...register('name')} />
          </FormField>
          <FormField label="Descripción" htmlFor="c-description" error={errors.description?.message}>
            <Textarea id="c-description" rows={3} {...register('description')} />
          </FormField>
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