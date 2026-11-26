/** Vista normalizada de una línea de carrito (independiente de servidor/local). */
export interface CartItemVM {
  productId: number
  name: string
  price: number
  imageUrl: string | null
  quantity: number
  subtotal: number
  stock: number | null
  available: boolean
  lineKey: string
}

/** Snapshot mínimo de producto para añadir al carrito desde el catálogo. */
export interface ProductSnapshot {
  id: number
  name: string
  price: number
  imageUrl: string | null
  stock: number | null
  available: boolean
}

export interface CartTotals {
  items: CartItemVM[]
  total: number
  count: number
}