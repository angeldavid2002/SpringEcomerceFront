import { useMutation } from '@tanstack/react-query'
import { errorMessage } from '@/lib/error-message'
import { useCreateProduct, useCreateProductWithImage, useUpdateProduct, useUpdateProductWithImage } from './use-products'
import type { Product } from '../types'
import type { ProductFormValues } from '../schemas/product'

export interface SaveProductInput {
  /** Producto a editar; `null` para crear uno nuevo. */
  product: Product | null
  values: ProductFormValues
  /** Archivo elegido en el formulario (sube al bucket). */
  imageFile: File | null
}

/** Normaliza el rating: '' / null / undefined → sin enviar. */
const toRating = (rating: ProductFormValues['rating']) =>
  rating === undefined || rating === '' || Number.isNaN(Number(rating))
    ? undefined
    : Number(rating)

/**
 * Guarda un producto eligiendo el endpoint correcto:
 * - **JSON** cuando no hay archivo (admite `rating`).
 * - **multipart** cuando se sube una imagen (el backend no acepta `rating` en
 *   ese formato, pero al actualizar lo conserva); al crear con imagen y rating
 *   se aplica el rating en un segundo paso.
 */
export const useSaveProduct = () => {
  const create = useCreateProduct()
  const update = useUpdateProduct()
  const createWithImage = useCreateProductWithImage()
  const updateWithImage = useUpdateProductWithImage()

  return useMutation({
    mutationFn: async ({ product, values, imageFile }: SaveProductInput) => {
      const rating = toRating(values.rating)
      const base = {
        name: values.name,
        description: values.description || '',
        price: Number(values.price),
        imageUrl: values.imageUrl || undefined,
        categoryId: Number(values.categoryId),
        rating,
      }

      if (product) {
        if (imageFile) {
          await updateWithImage.mutateAsync({
            id: product.id,
            body: { ...base, image: imageFile, active: product.active },
          })
        } else {
          await update.mutateAsync({
            id: product.id,
            body: { ...base, active: product.active },
          })
        }
        return product.id
      }

      if (imageFile) {
        const created = await createWithImage.mutateAsync({ ...base, image: imageFile })
        // El multipart ignora el rating: se aplica tras la creación.
        if (rating !== undefined) {
          await update.mutateAsync({ id: created.id, body: { ...base, active: true } })
        }
        return created.id
      }

      await create.mutateAsync(base)
      return null
    },
  })
}

/** Mensaje legible si el guardado falla. */
export const saveProductErrorMessage = (error: unknown, fallback = 'No se pudo guardar el producto.') =>
  errorMessage(error, fallback)