/** Contrato ProductResponse del backend (dto.product). */
export interface Product {
  id: number
  name: string
  description: string
  price: number
  rating: number
  imageUrl: string | null
  active: boolean
  categoryId: number | null
  categoryName: string | null
  stock: number | null
  available: boolean
  created: string
  updated: string
}

export interface ProductListParams {
  page?: number
  limit?: number
  minPrice?: number | null
  maxPrice?: number | null
  minRating?: number | null
}

/** Filtros combinados que la UI mantiene y el hook traduce a endpoint. */
export interface ProductFilters {
  search: string
  categoryId: number | null
  minPrice: number | null
  maxPrice: number | null
  minRating: number | null
  page: number
  limit: number
}

export interface ProductCreate {
  name: string
  description: string
  price: number
  imageUrl?: string
  categoryId: number
  rating?: number
}

export interface ProductUpdate extends ProductCreate {
  active: boolean
}