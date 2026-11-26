import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { inventoryApi, inventoryQueryKeys } from '../api/inventory-api'
import type { InventoryBody } from '../types'

export const useInventories = (enabled = true) =>
  useQuery({
    queryKey: inventoryQueryKeys.all,
    queryFn: inventoryApi.all,
    enabled,
    staleTime: 1000 * 30,
  })

export const useAdjustStock = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ productId, delta }: { productId: number; delta: number }) =>
      delta > 0
        ? inventoryApi.increase(productId, delta)
        : inventoryApi.decrease(productId, Math.abs(delta)),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: inventoryQueryKeys.all }),
  })
}

export const useUpdateInventory = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: InventoryBody }) =>
      inventoryApi.update(id, body),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: inventoryQueryKeys.all }),
  })
}

export const useCreateInventory = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ productId, body }: { productId: number; body: InventoryBody }) =>
      inventoryApi.create(productId, body),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: inventoryQueryKeys.all }),
  })
}

export const useDeleteInventory = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => inventoryApi.remove(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: inventoryQueryKeys.all }),
  })
}