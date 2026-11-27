import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { productQueryKeys, productsApi } from '../api/products-api'
import type { Product, ProductCreate, ProductFilters, ProductUpdate } from '../types'
import type { ProductImageBody, ProductImageUpdateBody } from '../api/products-api'

/** Prioriza search > categoría > listado base (el backend no combina filtros). */
const useProductList = (filters: ProductFilters) =>
  useQuery({
    queryKey: productQueryKeys.list(filters),
    queryFn: () => {
      if (filters.search.trim()) {
        return productsApi.search(filters.search.trim(), filters.page, filters.limit)
      }
      if (filters.categoryId) {
        return productsApi.byCategory(filters.categoryId, filters.page, filters.limit)
      }
      return productsApi.list({
        page: filters.page,
        limit: filters.limit,
        minPrice: filters.minPrice ?? undefined,
        maxPrice: filters.maxPrice ?? undefined,
        minRating: filters.minRating ?? undefined,
      })
    },
    // Las URLs de imagen van firmadas con caducidad: evitar servir datos muy viejos.
    staleTime: 1000 * 60,
    placeholderData: keepPreviousData,
  })

export const useProducts = useProductList

export const useProduct = (id: number) =>
  useQuery({
    queryKey: productQueryKeys.detail(id),
    queryFn: () => productsApi.byId(id),
    enabled: Number.isFinite(id) && id > 0,
    staleTime: 1000 * 60,
  })

export const useInvalidateProducts = () => {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: productQueryKeys.all })
}

export const useCreateProduct = () => {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: (body: ProductCreate) => productsApi.create(body),
    onSuccess: invalidate,
  })
}

export const useUpdateProduct = () => {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: ProductUpdate }) =>
      productsApi.update(id, body),
    onSuccess: invalidate,
  })
}

export const useCreateProductWithImage = () => {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: (body: ProductImageBody) => productsApi.createWithImage(body),
    onSuccess: invalidate,
  })
}

export const useUpdateProductWithImage = () => {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: ProductImageUpdateBody }) =>
      productsApi.updateWithImage(id, body),
    onSuccess: invalidate,
  })
}

export const useRemoveProductImage = () => {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: (id: number) => productsApi.removeImage(id),
    onSuccess: invalidate,
  })
}

export const useDeactivateProduct = () => {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: (id: number) => productsApi.deactivate(id),
    onSuccess: invalidate,
  })
}

export const useDeleteProduct = () => {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: (id: number) => productsApi.remove(id),
    onSuccess: invalidate,
  })
}

export type { Product }