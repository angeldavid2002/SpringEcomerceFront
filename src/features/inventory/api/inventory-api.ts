import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from '@/lib/api/http'
import type { InventoryBody, Inventory } from '../types'

export const inventoryApi = {
  all: () => apiGet<Inventory[]>('/inventories'),
  lowStock: () => apiGet<Inventory[]>('/inventories/low-stock'),
  byProduct: (productId: number) => apiGet<Inventory>(`/inventories/product/${productId}`),
  create: (productId: number, body: InventoryBody) =>
    apiPost<Inventory>(`/inventories?productId=${productId}`, body),
  update: (id: number, body: InventoryBody) =>
    apiPut<Inventory>(`/inventories/${id}`, body),
  increase: (productId: number, quantity: number) =>
    apiPatch<Inventory>(`/inventories/product/${productId}/increase?quantity=${quantity}`),
  decrease: (productId: number, quantity: number) =>
    apiPatch<Inventory>(`/inventories/product/${productId}/decrease?quantity=${quantity}`),
  remove: (id: number) => apiDelete<void>(`/inventories/${id}`),
}

export const inventoryQueryKeys = {
  all: ['inventory'] as const,
} as const