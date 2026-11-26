import { Container } from '@/components/common/container'
import { APP_NAME } from '@/lib/brand'

const year = new Date().getFullYear()

/**
 * Pie de página solo con información de marca: la navegación vive en la barra
 * superior (ver `store-header`) para no duplicar enlaces.
 */
export const StoreFooter = () => (
  <footer className="mt-16 border-t border-border bg-card/40">
    <Container className="flex flex-col items-center gap-2 py-8 text-sm text-muted-foreground sm:flex-row sm:justify-between">
      <p className="font-display text-base font-semibold text-foreground">{APP_NAME}</p>
      <p>
        © {year} {APP_NAME}. Proyecto de portafolio.
      </p>
    </Container>
  </footer>
)