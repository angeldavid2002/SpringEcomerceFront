import { CreditCard, RotateCcw, Truck } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Container } from '@/components/common/container'

interface TrustItem {
  icon: LucideIcon
  title: string
  description: string
}

const ITEMS: TrustItem[] = [
  {
    icon: Truck,
    title: 'Envío en 24-48 h',
    description: 'A toda la península, con seguimiento del pedido.',
  },
  {
    icon: CreditCard,
    title: 'Pago seguro',
    description: 'Tarjeta y servicios de pago cifrados en cada compra.',
  },
  {
    icon: RotateCcw,
    title: '30 días para devolver',
    description: 'Devoluciones sencillas, sin preguntas incómodas.',
  },
]

/** Franja de propuestas de valor: refuerza confianza bajo el hero (patrón ASOS). */
export const TrustStrip = () => (
  <section aria-label="Ventajas de comprar en la tienda" className="border-b border-border bg-card/40">
    <Container className="grid gap-4 py-6 sm:grid-cols-3 sm:gap-6">
      {ITEMS.map(({ icon: Icon, title, description }) => (
        <div key={title} className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-accent">
            <Icon className="size-4.5" aria-hidden />
          </span>
          <div>
            <p className="text-sm font-medium text-foreground">{title}</p>
            <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
          </div>
        </div>
      ))}
    </Container>
  </section>
)