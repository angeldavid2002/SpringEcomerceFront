export {
  useInventories,
  useAdjustStock,
  useUpdateInventory,
  useCreateInventory,
  useDeleteInventory,
} from './hooks/use-inventory'
export { inventoryApi, inventoryQueryKeys } from './api/inventory-api'
export type { Inventory, InventoryBody } from './types'