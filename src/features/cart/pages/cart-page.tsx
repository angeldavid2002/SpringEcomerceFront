import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { Container } from '@/components/common/container'
import { Button } from '@/components/ui/button'
import { ProductImage } from '@/components/common/product-image'
import { Breadcrumbs } from '@/components/common/breadcrumbs'
import { EmptyState } from '@/components/common/empty-state'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import { useToast } from '@/components/ui/toast'
import { useCart } from '../hooks/use-cart'
import type { CartItemVM } from '../types'
import { formatMoney } from '@/lib/format'

const CartRow = ({
  item,
  onQuantityChange,
  onRemove,
  pending,
}: {
  item: CartItemVM
  onQuantityChange: (quantity: number) => void
  onRemove: () => void
  pending: boolean
}) => (
  <li className="flex gap-4 py-4">
    <Link to={`/products/${item.productId}`} className="w-20 shrink-0 sm:w-24">
      <ProductImage src={item.imageUrl} alt={item.name} className="rounded-md border" />
    </Link>
    <div className="flex flex-1 flex-col gap-1">
      <Link
        to={`/products/${item.productId}`}
        className="text-sm font-medium hover:underline"
      >
        {item.name}
      </Link>
      <p className="text-sm text-muted-foreground">{formatMoney(item.price)} / unidad</p>
      <div className="mt-1 flex items-center gap-2">
        <div className="flex items-center rounded-md border border-input">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 rounded-r-none"
            onClick={() => onQuantityChange(item.quantity - 1)}
            disabled={pending}
            aria-label={`Disminuir cantidad de ${item.name}`}
          >
            <Minus className="size-3.5" />
          </Button>
          <span className="w-8 text-center text-sm tabular-nums">{item.quantity}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 rounded-l-none"
            onClick={() => onQuantityChange(item.quantity + 1)}
            disabled={pending}
            aria-label={`Aumentar cantidad de ${item.name}`}
          >
            <Plus className="size-3.5" />
          </Button>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={onRemove}
          disabled={pending}
          aria-label={`Quitar ${item.name} del carrito`}
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
    </div>
    <div className="flex flex-col items-end justify-between">
      <p className="font-display text-base font-semibold tabular-nums">
        {formatMoney(item.subtotal)}
      </p>
      {item.stock !== null && item.quantity >= item.stock ? (
        <p className="text-xs text-destructive">Máximo disponible</p>
      ) : null}
    </div>
  </li>
)

export const CartPage = () => {
  const { items, total, count, setQuantity, remove, clear, pending, mode } = useCart()
  const [confirmClear, setConfirmClear] = useState(false)
  const { success } = useToast()

  const handleClear = () => {
    clear()
    setConfirmClear(false)
    success('Carrito vaciado')
  }

  return (
    <Container className="py-8">
      <Breadcrumbs
        className="mb-4"
        items={[
          { label: 'Inicio', to: '/' },
          { label: 'Carrito' },
        ]}
      />

      <header className="mb-6 space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight">Tu carrito</h1>
        <p className="text-sm text-muted-foreground">
          {count > 0
            ? mode === 'guest'
              ? `${count} ${count === 1 ? 'artículo' : 'artículos'} guardados en este dispositivo.`
              : `${count} ${count === 1 ? 'artículo' : 'artículos'} en tu carrito.`
            : 'Aún no has añadido productos.'}
        </p>
      </header>

      {items.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="size-6" />}
          title="Tu carrito está vacío"
          description="Explora el catálogo y añade productos para empezar."
          action={
            <Button asChild className="mt-2">
              <Link to="/products">
                Ir al catálogo
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
          <ul className="divide-y divide-border border-y border-border">
            {items.map((item) => (
              <CartRow
                key={item.lineKey}
                item={item}
                pending={pending}
                onQuantityChange={(quantity) =>
                  quantity <= 0 ? remove(item.productId) : setQuantity(item.productId, quantity)
                }
                onRemove={() => remove(item.productId)}
              />
            ))}
          </ul>

          <aside className="h-fit space-y-4 rounded-lg border border-border bg-card p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-semibold">Resumen</h2>
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatMoney(total)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-4">
              <span className="font-medium">Total</span>
              <span className="font-display text-2xl font-semibold tabular-nums">
                {formatMoney(total)}
              </span>
            </div>
            <Button asChild size="lg" className="w-full">
              <Link to="/checkout">
                Proceder al pago
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button variant="ghost" size="sm" className="w-full" onClick={() => setConfirmClear(true)}>
              <Trash2 className="size-4" />
              Vaciar carrito
            </Button>
            <p className="text-xs text-muted-foreground">
              Los envíos e impuestos se calculan en el checkout.
            </p>
          </aside>
        </div>
      )}

      <ConfirmDialog
        open={confirmClear}
        onOpenChange={setConfirmClear}
        title="¿Vaciar el carrito?"
        description="Se quitarán todos los productos de tu carrito."
        confirmLabel="Vaciar"
        destructive
        onConfirm={handleClear}
      />
    </Container>
  )
}