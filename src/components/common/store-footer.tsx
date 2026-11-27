import { Link } from 'react-router-dom'
import { Container } from '@/components/common/container'
import { NewsletterForm } from '@/components/common/newsletter-form'
import { APP_NAME } from '@/lib/brand'

const year = new Date().getFullYear()

const COLUMNS: { title: string; links: { label: string; to: string }[] }[] = [
  {
    title: 'Tienda',
    links: [
      { label: 'Catálogo', to: '/products' },
      { label: 'Carrito', to: '/cart' },
      { label: 'Mis pedidos', to: '/orders' },
      { label: 'Mi perfil', to: '/account' },
    ],
  },
  {
    title: 'Cuenta',
    links: [
      { label: 'Iniciar sesión', to: '/login' },
      { label: 'Crear cuenta', to: '/register' },
      { label: 'Mis direcciones', to: '/account' },
    ],
  },
]

const PAYMENTS = ['Visa', 'Mastercard', 'PayPal']

/**
 * Pie editorial: marca + boletín, columnas de navegación y métodos de pago.
 * Los enlaces apuntan a rutas reales de la aplicación.
 */
export const StoreFooter = () => (
  <footer className="mt-16 border-t border-border bg-card/40">
    <Container className="grid gap-10 py-12 lg:grid-cols-[1.2fr_2fr]">
      <div className="space-y-4">
        <p className="font-display text-xl font-semibold tracking-tight">{APP_NAME}</p>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
          Piezas que destacan por su calidad, seleccionadas para ti. Proyecto de
          portafolio con tienda, carrito y pedidos funcionales.
        </p>
        <NewsletterForm />
      </div>

      <div className="grid gap-8 sm:grid-cols-3">
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title} className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-accent-foreground">
              {column.title}
            </h2>
            <ul className="space-y-2">
              {column.links.map((link) => (
                <li key={`${column.title}-${link.label}`}>
                  <Link
                    to={link.to}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-accent-foreground">
            Métodos de pago
          </h2>
          <ul className="flex flex-wrap gap-2">
            {PAYMENTS.map((method) => (
              <li
                key={method}
                className="rounded-md border border-border bg-background px-2 py-1 text-xs font-medium text-muted-foreground"
              >
                {method}
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">
            Pasarela de demo: no se procesan cobros reales.
          </p>
        </div>
      </div>
    </Container>

    <Container className="flex flex-col items-center gap-2 border-t border-border py-6 text-sm text-muted-foreground sm:flex-row sm:justify-between">
      <p>© {year} {APP_NAME}</p>
      <p>Proyecto de portafolio.</p>
    </Container>
  </footer>
)