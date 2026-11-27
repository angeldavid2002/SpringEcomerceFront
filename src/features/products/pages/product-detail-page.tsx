import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronLeft, Minus, Plus, ShoppingCart } from 'lucide-react'
import { Container } from '@/components/common/container'
import { ProductImage } from '@/components/common/product-image'
import { Breadcrumbs } from '@/components/common/breadcrumbs'
import { Rating } from '@/components/common/rating'
import { StockBadge } from '@/components/common/status-badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorBox } from '@/components/common/error-box'
import { useToast } from '@/components/ui/toast'
import { useCart } from '@/features/cart'
import { ProductStickyCta } from '../components/product-sticky-cta'
import { useElementVisible } from '../hooks/use-element-visible'
import { useProduct } from '../hooks/use-products'
import { formatMoney } from '@/lib/format'
import { ApiError } from '@/types'

export const ProductDetailPage = () => {
  const { id } = useParams()
  const productId = Number(id)
  const { data: product, isLoading, isError, error, refetch } = useProduct(productId)
  const { addProduct } = useCart()
  const { success } = useToast()
  const [quantity, setQuantity] = useState(1)
  const [addButtonVisible, attachAddButton] = useElementVisible<HTMLSpanElement>()

  useEffect(() => setQuantity(1), [productId])

  const notFound = error instanceof ApiError && error.status === 404
  const outOfStock = product?.stock === 0

  const handleAdd = () => {
    if (!product) return
    addProduct(
      {
        id: product.id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        stock: product.stock,
        available: product.available,
      },
      quantity,
    )
    success('Añadido al carrito', `${product.name} × ${quantity}`)
  }

  if (isLoading) {
    return (
      <Container className="py-8">
        <div className="grid gap-8 md:grid-cols-2" role="status" aria-busy="true">
          <span className="sr-only">Cargando producto…</span>
          <Skeleton className="aspect-square w-full rounded-lg" />
          <div className="space-y-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-9 w-3/4" />
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </Container>
    )
  }

  if (notFound || (!product && isError)) {
    return (
      <Container className="py-16">
        <div className="mx-auto max-w-md space-y-4 text-center">
          <h1 className="text-2xl font-semibold">Producto no encontrado</h1>
          <p className="text-sm text-muted-foreground">
            El producto que buscas no existe o ya no está disponible.
          </p>
          <Button asChild>
            <Link to="/products">
              <ChevronLeft className="size-4" />
              Volver al catálogo
            </Link>
          </Button>
        </div>
      </Container>
    )
  }

  if (isError) {
    return (
      <Container className="py-8">
        <ErrorBox error={error} onRetry={() => void refetch()} />
      </Container>
    )
  }

  return (
    <Container className="py-8">
      <Breadcrumbs
        className="mb-6"
        items={[
          { label: 'Inicio', to: '/' },
          { label: 'Catálogo', to: '/products' },
          { label: product!.name },
        ]}
      />

      <div className="grid gap-8 md:grid-cols-2">
        <ProductImage src={product!.imageUrl} alt={product!.name} className="rounded-lg border" />

        <div className="flex flex-col gap-4">
          {product!.categoryName ? (
            <Link
              to={`/products?category=${product!.categoryId}`}
              className="text-xs font-medium uppercase tracking-widest text-accent-foreground hover:underline"
            >
              {product!.categoryName}
            </Link>
          ) : null}
          <h1 className="text-3xl font-semibold tracking-tight">{product!.name}</h1>
          <Rating value={product!.rating} showValue />
          <p className="font-display text-4xl font-semibold tabular-nums">{formatMoney(product!.price)}</p>
          <StockBadge stock={product!.stock} available={product!.available} />

          <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
            {product!.description || 'Este producto no tiene descripción.'}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-4">
            <div className="flex items-center rounded-lg border border-input">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="rounded-r-none"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                aria-label="Disminuir cantidad"
              >
                <Minus className="size-4" />
              </Button>
              <span className="w-12 text-center text-sm tabular-nums" aria-live="polite">
                {quantity}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="rounded-l-none"
                onClick={() =>
                  setQuantity((q) => Math.min(q + 1, product!.stock ?? 99))
                }
                disabled={product!.stock !== null && quantity >= product!.stock}
                aria-label="Aumentar cantidad"
              >
                <Plus className="size-4" />
              </Button>
            </div>
            <span ref={attachAddButton} className="inline-flex">
              <Button size="lg" onClick={handleAdd} disabled={outOfStock}>
                <ShoppingCart className="size-4" />
                {outOfStock ? 'Sin existencias' : 'Añadir al carrito'}
              </Button>
            </span>
          </div>
        </div>
      </div>

      <ProductStickyCta
        product={product!}
        ctaVisible={addButtonVisible}
        onAdd={handleAdd}
      />
    </Container>
  )
}