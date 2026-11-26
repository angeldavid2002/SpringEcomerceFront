import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cartApi, cartQueryKeys, type CartResponse } from '../api/cart-api'
import { useGuestCartStore } from '../store/guest-cart-store'
import { useAuth } from '@/features/auth/hooks/use-auth'
import type {
  CartItemVM,
  CartTotals,
  ProductSnapshot,
} from '../types'

const guestToVM = (items: ReturnType<typeof useGuestCartStore.getState>['items']): CartItemVM[] =>
  items.map((item) => ({
    lineKey: `g-${item.id}`,
    productId: item.id,
    name: item.name,
    price: item.price,
    imageUrl: item.imageUrl,
    quantity: item.quantity,
    subtotal: item.price * item.quantity,
    stock: item.stock,
    available: item.available,
  }))

const serverToVM = (cart: CartResponse): CartItemVM[] =>
  cart.items.map((item) => ({
    lineKey: `s-${item.id}`,
    productId: item.productId,
    name: item.productName,
    price: item.productPrice,
    imageUrl: null,
    quantity: item.quantity,
    subtotal: item.subtotal,
    stock: null,
    available: true,
  }))

/**
 * Carrito unificado: invitado (persistido en local) o servidor (autenticado).
 * Expone líneas + total normalizados y las mismas acciones en ambos modos.
 */
export const useCart = () => {
  const { isAuthenticated } = useAuth()
  const queryClient = useQueryClient()

  const guestItems = useGuestCartStore((s) => s.items)
  const guestAdd = useGuestCartStore((s) => s.add)
  const guestSetQuantity = useGuestCartStore((s) => s.setQuantity)
  const guestRemove = useGuestCartStore((s) => s.remove)
  const guestClear = useGuestCartStore((s) => s.clear)

  const serverCart = useQuery({
    queryKey: cartQueryKeys.cart,
    queryFn: cartApi.get,
    enabled: isAuthenticated,
  })

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: cartQueryKeys.cart })

  const serverAdd = useMutation({
    mutationFn: cartApi.add,
    onSuccess: invalidate,
  })
  const serverUpdate = useMutation({
    mutationFn: cartApi.update,
    onSuccess: invalidate,
  })
  const serverRemove = useMutation({
    mutationFn: cartApi.remove,
    onSuccess: invalidate,
  })
  const serverClear = useMutation({
    mutationFn: cartApi.clear,
    onSuccess: invalidate,
  })

  const items: CartItemVM[] = isAuthenticated
    ? serverCart.data
      ? serverToVM(serverCart.data)
      : []
    : guestToVM(guestItems)

  const totals: CartTotals = {
    items,
    total: isAuthenticated ? (serverCart.data?.total ?? 0) : items.reduce((a, i) => a + i.subtotal, 0),
    count: items.reduce((a, i) => a + i.quantity, 0),
  }

  const addProduct = (product: ProductSnapshot, quantity = 1) => {
    if (isAuthenticated) {
      serverAdd.mutate({ productId: product.id, quantity })
    } else {
      guestAdd(product, quantity)
    }
  }

  const setQuantity = (productId: number, quantity: number) => {
    if (isAuthenticated) serverUpdate.mutate({ productId, quantity })
    else guestSetQuantity(productId, quantity)
  }

  const remove = (productId: number) => {
    if (isAuthenticated) serverRemove.mutate(productId)
    else guestRemove(productId)
  }

  const clear = () => {
    if (isAuthenticated) serverClear.mutate()
    else guestClear()
  }

  return {
    mode: isAuthenticated ? 'server' : 'guest',
    ...totals,
    isLoading: isAuthenticated && serverCart.isPending,
    addProduct,
    setQuantity,
    remove,
    clear,
    pending:
      serverAdd.isPending ||
      serverUpdate.isPending ||
      serverRemove.isPending ||
      serverClear.isPending,
  }
}

export const useCartCount = () => useCart().count