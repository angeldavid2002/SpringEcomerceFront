import { apiDelete, apiGet, apiPost, apiPut } from '@/lib/api/http'
import type { Page } from '@/types'
import type { Category, CategoryCreate, CategoryImageBody, CategoryUpdate } from '../types'

/**
 * Convierte el cuerpo a `multipart/form-data`: el backend lee los campos de
 * texto con `@RequestParam` y el archivo con `@RequestPart("image")`.
 */
const toCategoryForm = (body: CategoryImageBody): FormData => {
  const form = new FormData()
  form.append('name', body.name)
  if (body.description) form.append('description', body.description)
  if (body.active !== undefined) form.append('active', String(body.active))
  if (body.image) form.append('image', body.image)
  return form
}

export const categoriesApi = {
  list: (params: { page?: number; limit?: number } = {}) =>
    apiGet<Page<Category>>('/categories', params),
  byId: (id: number) => apiGet<Category>(`/categories/${id}`),
  create: (body: CategoryCreate) => apiPost<Category>('/categories', body),
  /** Crea la categoría subiendo la imagen al bucket (multipart). */
  createWithImage: (body: CategoryImageBody) =>
    apiPost<Category>('/categories', toCategoryForm(body)),
  update: (id: number, body: CategoryUpdate) =>
    apiPut<Category>(`/categories/${id}`, body),
  /** Actualiza la categoría; si lleva imagen, reemplaza la anterior en el bucket. */
  updateWithImage: (id: number, body: CategoryImageBody) =>
    apiPut<Category>(`/categories/${id}`, toCategoryForm(body)),
  /** Borra solo la imagen del bucket; la categoría se conserva. */
  removeImage: (id: number) => apiDelete<void>(`/categories/${id}/image`),
  remove: (id: number) => apiDelete<void>(`/categories/${id}`),
}

export const categoryQueryKeys = {
  all: ['categories'] as const,
  list: (params: Record<string, unknown>) => ['categories', 'list', params] as const,
}