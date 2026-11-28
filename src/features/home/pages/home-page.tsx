import { Link } from 'react-router-dom'
import { Container } from '@/components/common/container'
import { TrustStrip } from '@/components/common/trust-strip'
import { ProductGrid } from '@/features/products/components/product-grid'
import { useProducts } from '@/features/products/hooks/use-products'
import { useCategories } from '@/features/categories'
import { HomeHero } from '../components/home-hero'
import { CategoryTile } from '../components/category-tile'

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

  // El hero rota con las fotos reales del catálogo (URLs firmadas del bucket);
  // si ninguna está disponible todavía, el propio hero cae al degradado cálido.
  const heroImages =
    products?.content
      .map((product) => product.imageUrl)
      .filter((url): url is string => Boolean(url)) ?? []

  return (
    <div className="space-y-16 pb-8">
      <HomeHero images={heroImages} />

      <TrustStrip />

      {/* Categorías */}
      {categories.length > 0 ? (
        <Container className="space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-2xl font-semibold tracking-tight">Categorías</h2>
            <Link
              to="/products"
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Ver todo
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((category, index) => (
              <CategoryTile key={category.id} category={category} index={index} />
            ))}
          </div>
        </Container>
      ) : null}

      {/* Destacados */}
      <Container className="space-y-6">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">Destacados</h2>
          <Link
            to="/products"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Ver catálogo
          </Link>
        </div>
        <ProductGrid products={products?.content ?? []} loading={!products} />
      </Container>
    </div>
  )
}