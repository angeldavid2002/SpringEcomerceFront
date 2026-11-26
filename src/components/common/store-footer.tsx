import { Link } from 'react-router-dom'
import { Container } from '@/components/common/container'
import { APP_NAME } from '@/lib/brand'

const year = new Date().getFullYear()

export const StoreFooter = () => (
  <footer className="mt-16 border-t border-border bg-card/40">
    <Container className="flex flex-col items-center justify-between gap-4 py-8 text-sm text-muted-foreground sm:flex-row">
      <p className="font-display text-base font-semibold text-foreground">{APP_NAME}</p>
      <nav className="flex items-center gap-5">
        <Link to="/products" className="hover:text-foreground">
          Catálogo
        </Link>
        <Link to="/cart" className="hover:text-foreground">
          Carrito
        </Link>
        <Link to="/orders" className="hover:text-foreground">
          Pedidos
        </Link>
      </nav>
      <p>© {year} {APP_NAME}. Proyecto de portafolio.</p>
    </Container>
  </footer>
)