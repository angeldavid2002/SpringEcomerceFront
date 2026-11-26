/** Contrato CategoryResponse del backend (dto.category). */
export interface Category {
  id: number
  name: string
  description: string
  active: boolean
  created: string
  updated: string
}

export interface CategoryCreate {
  name: string
  description: string
}

export interface CategoryUpdate extends CategoryCreate {
  active: boolean
}