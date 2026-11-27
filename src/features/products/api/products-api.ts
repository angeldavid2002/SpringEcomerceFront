import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from '@/lib/api/http'
import type { Page } from '@/types'
import type { Product, ProductCreate, ProductFilters, ProductUpdate } from '../types'

/** Cuerpo de producto que además puede llevar una imagen subida (bucket). */
export interface ProductImageBody {
  name: string
  description?: string
  price: number
  categoryId: number
  imageUrl?: string
  /** Archivo seleccionado; si es `null` se envía solo la URL. */
  image?: File | null
}

export interface ProductImageUpdateBody extends ProductImageBody {
  active: boolean
}

/**
 * Convierte el cuerpo a `multipart/form-data`: el backend lee los campos de
 * texto con `@RequestParam` y el archivo con `@RequestPart("image")`.
 */
const toProductForm = (body: ProductImageBody): FormData => {
  const form = new FormData()
  form.append('name', body.name)
  if (body.description) form.append('description', body.description)
  form.append('price', String(body.price))
  form.append('categoryId', String(body.categoryId))
  if (body.imageUrl) form.append('imageUrl', body.imageUrl)
  if (body.image) form.append('image', body.image)
  return form
}

export const productsApi = {
  list: (params: Record<string, string | number | undefined>) =>
    apiGet<Page<Product>>('/products', params),
  byId: (id: number) => apiGet<Product>(`/products/${id}`),
  byCategory: (id: number, page: number, limit: number) =>
    apiGet<Page<Product>>(`/products/category/${id}`, { page, limit }),
  search: (name: string, page: number, limit: number) =>
    apiGet<Page<Product>>('/products/search', { name, page, limit }),
  create: (body: ProductCreate) => apiPost<Product>('/products', body),
  /** Crea el producto subiendo la imagen al bucket (multipart). */
  createWithImage: (body: ProductImageBody) =>
    apiPost<Product>('/products', toProductForm(body)),
  update: (id: number, body: ProductUpdate) =>
    apiPut<Product>(`/products/${id}`, body),
  /** Actualiza el producto; si lleva imagen, reemplaza la anterior en el bucket. */
  updateWithImage: (id: number, body: ProductImageUpdateBody) => {
    const form = toProductForm(body)
    form.append('active', String(body.active))
    return apiPut<Product>(`/products/${id}`, form)
  },
  /** Borra solo la imagen del bucket; el producto se conserva. */
  removeImage: (id: number) => apiDelete<void>(`/products/${id}/image`),
  deactivate: (id: number) => apiPatch<Product>(`/products/${id}/deactivate`),
  remove: (id: number) => apiDelete<void>(`/products/${id}`),
}

export const productQueryKeys = {
  all: ['products'] as const,
  list: (filters: ProductFilters) => ['products', 'list', filters] as const,
  detail: (id: number) => ['products', 'detail', id] as const,
}