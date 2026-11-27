import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, ShoppingCart } from 'lucide-react'
import { ProductImage } from '@/components/common/product-image'
import { Rating } from '@/components/common/rating'
import { Button } from '@/components/ui/button'
import { StockBadge } from '@/components/common/status-badge'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/cn'
import { useCart } from '@/features/cart'
import { formatMoney } from '@/lib/format'
import type { Product } from '../types'

interface ProductCardProps {
  product: Product
}

const LOW_STOCK_MAX = 5

export const ProductCard = ({ product }: ProductCardProps) => {
  const { addProduct } = useCart()
  const { success, error: toastError } = useToast()
  const [added, setAdded] = useState(false)
  const addedTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(addedTimer.current), [])

  const outOfStock = product.stock === 0
  const lowStock = product.stock !== null && product.stock > 0 && product.stock <= LOW_STOCK_MAX

  const handleAdd = () => {
    if (outOfStock) {
      toastError('Sin existencias', product.name)
      return
    }
    addProduct({
      id: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      stock: product.stock,
      available: product.available,
    })
    success('Añadido al carrito', product.name)
    setAdded(true)
    clearTimeout(addedTimer.current)
    addedTimer.current = setTimeout(() => setAdded(false), 1600)
  }

  return (
    <article
      className={cn(
        'group flex flex-col overflow-hidden rounded-lg border border-border bg-card',
        'transition-[box-shadow,border-color] duration-200',
        'hover:border-accent/60 hover:shadow-md',
      )}
      data-testid="product-card"
    >
      <Link
        to={`/products/${product.id}`}
        className="relative block overflow-hidden"
        tabIndex={-1}
        aria-hidden
      >
        <ProductImage
          src={product.imageUrl}
          alt={product.name}
          className="transition-transform duration-300 group-hover:scale-[1.04]"
        />
        {lowStock ? (
          <span className="absolute left-2 top-2 rounded-full border border-border bg-card/90 px-2 py-0.5 text-[11px] font-medium text-foreground shadow-sm backdrop-blur-sm">
            ¡Solo {product.stock} uds.!
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        {product.categoryName ? (
          <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            {product.categoryName}
          </span>
        ) : null}
        <h3 className="text-sm font-medium leading-snug">
          <Link to={`/products/${product.id}`} className="hover:underline">
            {product.name}
          </Link>
        </h3>
        <Rating value={product.rating} />
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <span className="font-display text-lg font-semibold tabular-nums">
            {formatMoney(product.price)}
          </span>
          <Button
            size="icon"
            variant={outOfStock ? 'outline' : added ? 'accent' : 'primary'}
            onClick={handleAdd}
            disabled={outOfStock}
            aria-label={`Añadir ${product.name} al carrito`}
          >
            {added ? <Check /> : <ShoppingCart />}
          </Button>
        </div>
        <StockBadge stock={product.stock} available={product.available} />
      </div>
    </article>
  )
}