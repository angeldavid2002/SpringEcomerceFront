import { apiDelete, apiGet, apiPost, apiPut } from '@/lib/api/http'
import type { Page } from '@/types'
import type { Category, CategoryCreate, CategoryUpdate } from '../types'

export const categoriesApi = {
  list: (params: { page?: number; limit?: number } = {}) =>
    apiGet<Page<Category>>('/categories', params),
  byId: (id: number) => apiGet<Category>(`/categories/${id}`),
  create: (body: CategoryCreate) => apiPost<Category>('/categories', body),
  update: (id: number, body: CategoryUpdate) =>
    apiPut<Category>(`/categories/${id}`, body),
  remove: (id: number) => apiDelete<void>(`/categories/${id}`),
}

export const categoryQueryKeys = {
  all: ['categories'] as const,
  list: (params: Record<string, unknown>) => ['categories', 'list', params] as const,
}