import { Link } from 'react-router-dom'
import { Home, Search } from 'lucide-react'
import { Container } from '@/components/common/container'
import { Breadcrumbs } from '@/components/common/breadcrumbs'
import { Button } from '@/components/ui/button'

export const NotFoundPage = () => (
  <Container className="flex min-h-[60vh] flex-col items-center justify-center gap-5 py-16 text-center">
    <Breadcrumbs
      className="self-start"
      items={[
        { label: 'Inicio', to: '/' },
        { label: 'Página no encontrada' },
      ]}
    />
    <p className="font-display text-7xl font-semibold text-accent-foreground">404</p>
    <h1 className="text-2xl font-semibold">Página no encontrada</h1>
    <p className="max-w-sm text-sm text-muted-foreground">
      La dirección que buscas no existe o fue movida. Vuelve al inicio o explora el
      catálogo.
    </p>
    <div className="flex flex-wrap justify-center gap-3">
      <Button asChild>
        <Link to="/">
          <Home className="size-4" />
          Ir al inicio
        </Link>
      </Button>
      <Button asChild variant="outline">
        <Link to="/products">
          <Search className="size-4" />
          Ver catálogo
        </Link>
      </Button>
    </div>
  </Container>
)