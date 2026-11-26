import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { ProductSnapshot } from '@/features/cart/types'

/**
 * Carrito de invitado (persistido en localStorage). Para usuarios autenticados
 * el carrito vive en el backend; al iniciar sesión estas líneas se sincronizan.
 */
export interface GuestCartItem extends ProductSnapshot {
  quantity: number
}

interface GuestCartState {
  items: GuestCartItem[]
  add: (product: ProductSnapshot, quantity: number) => void
  setQuantity: (productId: number, quantity: number) => void
  remove: (productId: number) => void
  clear: () => void
}

export const useGuestCartStore = create<GuestCartState>()(
  persist(
    (set) => ({
      items: [],
      add: (product, quantity) =>
        set((state) => {
          const existing = state.items.find((i) => i.id === product.id)
          const next = existing
            ? state.items.map((i) =>
                i.id === product.id ? { ...i, ...product, quantity: i.quantity + quantity } : i,
              )
            : [...state.items, { ...product, quantity }]
          return { items: next }
        }),
      setQuantity: (productId, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((i) => i.id !== productId)
              : state.items.map((i) =>
                  i.id === productId ? { ...i, quantity } : i,
                ),
        })),
      remove: (productId) =>
        set((state) => ({ items: state.items.filter((i) => i.id !== productId) })),
      clear: () => set({ items: [] }),
    }),
    {
      name: 'guest-cart',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)

export const guestCartCount = (items: GuestCartItem[]) =>
  items.reduce((acc, item) => acc + item.quantity, 0)