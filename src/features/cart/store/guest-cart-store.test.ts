import { beforeEach, describe, expect, it } from 'vitest'
import { useGuestCartStore } from './guest-cart-store'
import type { ProductSnapshot } from '@/features/cart/types'

const product = (id: number, price = 10): ProductSnapshot => ({
  id,
  name: `Producto ${id}`,
  price,
  imageUrl: null,
  stock: 5,
  available: true,
})

const state = () => useGuestCartStore.getState()

describe('guest cart store', () => {
  beforeEach(() => state().clear())

  it('añade productos', () => {
    state().add(product(1), 2)
    expect(state().items).toHaveLength(1)
    expect(state().items[0].quantity).toBe(2)
  })

  it('incrementa la cantidad al reañadir', () => {
    state().add(product(1), 1)
    state().add(product(1), 3)
    expect(state().items[0].quantity).toBe(4)
    expect(state().items).toHaveLength(1)
  })

  it('actualiza y elimina por cantidad', () => {
    state().add(product(1), 2)
    state().setQuantity(1, 7)
    expect(state().items[0].quantity).toBe(7)
    state().setQuantity(1, 0)
    expect(state().items).toHaveLength(0)
  })

  it('elimina un producto del carrito', () => {
    state().add(product(1), 1)
    state().add(product(2), 1)
    state().remove(1)
    expect(state().items.map((i) => i.id)).toEqual([2])
  })
})