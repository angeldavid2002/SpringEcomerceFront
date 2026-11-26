import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import { Container } from '@/components/common/container'
import { Button } from '@/components/ui/button'
import { ProductGrid } from '@/features/products/components/product-grid'
import { useProducts } from '@/features/products/hooks/use-products'
import { useCategories } from '@/features/categories'
import { APP_NAME } from '@/lib/brand'

const FEATURED = {
  search: '',
  categoryId: null,
  minPrice: null,
  maxPrice: null,
  minRating: null,
  page: 0,
  limit: 8,
}

export const HomePage = () => {
  const { data: products } = useProducts(FEATURED)
  const { data: categories = [] } = useCategories()

  return (
    <div className="space-y-16 pb-8">
      {/* Hero editorial */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-accent/10 via-background to-background">
        <Container className="relative py-20 text-center lg:py-28">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
            <Sparkles className="size-3.5 text-accent" />
            Bienvenido a {APP_NAME}
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Piezas que{' '}
            <span className="relative inline-block">
              <span className="relative z-10 text-accent-foreground">destacan</span>
              <span className="absolute inset-x-0 bottom-1 z-0 h-3 rounded-sm bg-accent/60" aria-hidden />
            </span>{' '}
            por su calidad.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Explora el catálogo, añade tus favoritos al carrito y completa tu compra
            en pocos pasos. Una experiencia simple, rápida y elegante.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg">
              <Link to="/products">
                Explorar catálogo
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/orders">Mis pedidos</Link>
            </Button>
          </div>
        </Container>
      </section>

      {/* Categorías */}
      {categories.length > 0 ? (
        <Container className="space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-2xl font-semibold tracking-tight">Categorías</h2>
            <Link to="/products" className="text-sm text-muted-foreground hover:text-foreground">
              Ver todo
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/products?category=${category.id}`}
                className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium transition-colors hover:border-accent hover:bg-accent/10"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </Container>
      ) : null}

      {/* Destacados */}
      <Container className="space-y-6">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">Destacados</h2>
          <Link to="/products" className="text-sm text-muted-foreground hover:text-foreground">
            Ver catálogo
          </Link>
        </div>
        <ProductGrid products={products?.content ?? []} loading={!products} />
      </Container>
    </div>
  )
}