/** Contrato CategoryResponse del backend (dto.category). */
export interface Category {
  id: number
  name: string
  description: string
  /** URL firmada y temporal de la imagen en el bucket; `null` si no tiene. */
  imageUrl: string | null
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

/** Campos de texto que el backend acepta también por `multipart/form-data`. */
export interface CategoryImageBody {
  name: string
  description?: string
  /** Archivo seleccionado; si es `null` se envía solo JSON. */
  image?: File | null
  /** Solo para actualizar (`PUT /categories/{id}` multipart). */
  active?: boolean
}