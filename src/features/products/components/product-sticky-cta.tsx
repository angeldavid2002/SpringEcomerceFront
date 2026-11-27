import { ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import { formatMoney } from '@/lib/format'
import type { Product } from '../types'

interface ProductStickyCtaProps {
  product: Product
  /** El botón original está visible: la barra se oculta. */
  ctaVisible: boolean
  onAdd: () => void
}

/**
 * Barra de compra fija para viewports pequeños (patrón Apple): aparece al
 * desplazarse más allá del botón original y nunca compite con él en pantalla.
 */
export const ProductStickyCta = ({
  product,
  ctaVisible,
  onAdd,
}: ProductStickyCtaProps) => {
  const outOfStock = product.stock === 0

  return (
    <div
      inert={ctaVisible}
      aria-hidden={ctaVisible}
      className={cn(
        'fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur transition-transform duration-200 md:hidden',
        ctaVisible ? 'pointer-events-none translate-y-full' : 'translate-y-0',
      )}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{product.name}</p>
          <p className="font-display text-base font-semibold tabular-nums">
            {formatMoney(product.price)}
          </p>
        </div>
        <Button onClick={onAdd} disabled={outOfStock} className="shrink-0">
          <ShoppingCart className="size-4" />
          {outOfStock ? 'Sin stock' : 'Añadir'}
        </Button>
      </div>
    </div>
  )
}