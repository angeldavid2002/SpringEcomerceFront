import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { categoryQueryKeys, categoriesApi } from '../api/categories-api'
import type { CategoryCreate, CategoryImageBody, CategoryUpdate } from '../types'

/** Categorías activas para nav y filtros (el backend pagina sobre la lista completa). */
export const useCategories = () =>
  useQuery({
    queryKey: categoryQueryKeys.list({ limit: 100, active: true }),
    queryFn: async () => {
      const page = await categoriesApi.list({ limit: 100 })
      return page.content.filter((c) => c.active)
    },
    staleTime: 1000 * 60 * 10,
  })

/** Todas las categorías (admin), incluidas las inactivas. */
export const useAllCategories = () =>
  useQuery({
    queryKey: categoryQueryKeys.list({ limit: 100 }),
    queryFn: async () => (await categoriesApi.list({ limit: 100 })).content,
    staleTime: 1000 * 30,
  })

export const useInvalidateCategories = () => {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: categoryQueryKeys.all })
}

export const useCreateCategory = () => {
  const invalidate = useInvalidateCategories()
  return useMutation({
    mutationFn: (body: CategoryCreate) => categoriesApi.create(body),
    onSuccess: invalidate,
  })
}

export const useCreateCategoryWithImage = () => {
  const invalidate = useInvalidateCategories()
  return useMutation({
    mutationFn: (body: CategoryImageBody) => categoriesApi.createWithImage(body),
    onSuccess: invalidate,
  })
}

export const useUpdateCategory = () => {
  const invalidate = useInvalidateCategories()
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: CategoryUpdate }) =>
      categoriesApi.update(id, body),
    onSuccess: invalidate,
  })
}

export const useUpdateCategoryWithImage = () => {
  const invalidate = useInvalidateCategories()
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: CategoryImageBody }) =>
      categoriesApi.updateWithImage(id, body),
    onSuccess: invalidate,
  })
}

/** Quita solo la imagen del bucket; la categoría se conserva. */
export const useRemoveCategoryImage = () => {
  const invalidate = useInvalidateCategories()
  return useMutation({
    mutationFn: (id: number) => categoriesApi.removeImage(id),
    onSuccess: invalidate,
  })
}

export const useDeleteCategory = () => {
  const invalidate = useInvalidateCategories()
  return useMutation({
    mutationFn: (id: number) => categoriesApi.remove(id),
    onSuccess: invalidate,
  })
}