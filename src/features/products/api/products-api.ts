import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from '@/lib/api/http'
import type { Page } from '@/types'
import type { Product, ProductCreate, ProductFilters, ProductUpdate } from '../types'

export const productsApi = {
  list: (params: Record<string, string | number | undefined>) =>
    apiGet<Page<Product>>('/products', params),
  byId: (id: number) => apiGet<Product>(`/products/${id}`),
  byCategory: (id: number, page: number, limit: number) =>
    apiGet<Page<Product>>(`/products/category/${id}`, { page, limit }),
  search: (name: string, page: number, limit: number) =>
    apiGet<Page<Product>>('/products/search', { name, page, limit }),
  create: (body: ProductCreate) => apiPost<Product>('/products', body),
  update: (id: number, body: ProductUpdate) =>
    apiPut<Product>(`/products/${id}`, body),
  deactivate: (id: number) => apiPatch<Product>(`/products/${id}/deactivate`),
  remove: (id: number) => apiDelete<void>(`/products/${id}`),
}

export const productQueryKeys = {
  all: ['products'] as const,
  list: (filters: ProductFilters) => ['products', 'list', filters] as const,
  detail: (id: number) => ['products', 'detail', id] as const,
}