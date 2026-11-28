import { useMutation } from '@tanstack/react-query'
import {
  useCreateCategory,
  useCreateCategoryWithImage,
  useUpdateCategory,
  useUpdateCategoryWithImage,
} from './use-categories'
import type { CategoryFormValues } from '../schemas/category'

export interface SaveCategoryInput {
  /** Categoría a editar; `null` para crear una nueva. */
  category: { id: number; active: boolean } | null
  values: CategoryFormValues
  /** Archivo elegido en el formulario (sube al bucket). */
  imageFile: File | null
}

/**
 * Guarda una categoría eligiendo el endpoint correcto:
 * - **JSON** cuando no hay archivo (mismo cuerpo que antes).
 * - **multipart** cuando se sube una imagen (la sube al bucket).
 */
export const useSaveCategory = () => {
  const create = useCreateCategory()
  const update = useUpdateCategory()
  const createWithImage = useCreateCategoryWithImage()
  const updateWithImage = useUpdateCategoryWithImage()

  return useMutation({
    mutationFn: async ({ category, values, imageFile }: SaveCategoryInput) => {
      const base = {
        name: values.name,
        description: values.description || '',
      }

      if (category) {
        if (imageFile) {
          await updateWithImage.mutateAsync({
            id: category.id,
            body: { ...base, image: imageFile, active: category.active },
          })
        } else {
          await update.mutateAsync({
            id: category.id,
            body: { ...base, active: category.active },
          })
        }
        return category.id
      }

      if (imageFile) {
        await createWithImage.mutateAsync({ ...base, image: imageFile })
        return null
      }

      await create.mutateAsync(base)
      return null
    },
  })
}