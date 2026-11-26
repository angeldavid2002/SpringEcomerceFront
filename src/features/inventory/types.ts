/** Contrato InventoryResponse del backend (dto.inventory). */
export interface Inventory {
  id: number
  productId: number
  productName: string
  stock: number
  minStock: number
  lowStock: boolean
  updated: string
}

export interface InventoryBody {
  stock: number
  minStock: number
}