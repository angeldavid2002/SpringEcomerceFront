import { useState } from 'react'
import { ImageOff, Pencil, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { ErrorBox } from '@/components/common/error-box'
import { EmptyState } from '@/components/common/empty-state'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import { ActiveBadge } from '@/components/common/status-badge'
import { TBody, TD, TH, THead, TR, Table } from '@/components/ui/table'
import { useToast } from '@/components/ui/toast'
import {
  useAllCategories,
  useRemoveCategoryImage,
  useDeleteCategory,
} from '../hooks/use-categories'
import { useSaveCategory } from '../hooks/use-save-category'
import { CategoryDialog } from '../components/category-dialog'
import { isUsableImageUrl } from '@/lib/product-image-url'
import { errorMessage } from '@/lib/error-message'
import type { Category } from '../types'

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