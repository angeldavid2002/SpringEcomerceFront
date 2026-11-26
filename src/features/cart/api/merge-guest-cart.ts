import { cartApi } from './cart-api'
import { useGuestCartStore } from '../store/guest-cart-store'

/**
 * Al iniciar sesión, vuelca el carrito de invitado (localStorage) en el carrito
 * del servidor y limpia el local. Tolerante a fallos por línea.
 */
export const mergeGuestCartOnLogin = async () => {
  const items = useGuestCartStore.getState().items
  if (items.length === 0) return

  for (const item of items) {
    try {
      await cartApi.add({ productId: item.id, quantity: item.quantity })
    } catch {
      // Una línea puede fallar (producto inactivo); se ignora y se sigue.
    }
  }
  useGuestCartStore.getState().clear()
}