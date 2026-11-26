import { Link } from 'react-router-dom'
import { ShoppingCart } from 'lucide-react'
import { ProductImage } from '@/components/common/product-image'
import { Rating } from '@/components/common/rating'
import { Button } from '@/components/ui/button'
import { StockBadge } from '@/components/common/status-badge'
import { useToast } from '@/components/ui/toast'
import { useCart } from '@/features/cart'
import { formatMoney } from '@/lib/format'
import type { Product } from '../types'

interface ProductCardProps {
  product: Product
}

export const ProductCard = ({ product }: ProductCardProps) => {
  const { addProduct } = useCart()
  const { success, error: toastError } = useToast()
  const outOfStock = product.stock === 0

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
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-md">
      <Link to={`/products/${product.id}`} className="block overflow-hidden">
        <ProductImage
          src={product.imageUrl}
          alt={product.name}
          className="transition-transform duration-300 group-hover:scale-105"
        />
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
            variant={outOfStock ? 'outline' : 'primary'}
            onClick={handleAdd}
            disabled={outOfStock}
            aria-label={`Añadir ${product.name} al carrito`}
          >
            <ShoppingCart />
          </Button>
        </div>
        <StockBadge stock={product.stock} available={product.available} />
      </div>
    </article>
  )
}