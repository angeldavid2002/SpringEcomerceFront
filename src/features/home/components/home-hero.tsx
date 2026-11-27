import { useState } from 'react'
import { ArrowRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Container } from '@/components/common/container'
import { APP_NAME } from '@/lib/brand'

interface HomeHeroProps {
  /** Foto de producto (URL firmada del bucket) para el hero a sangre. */
  imageUrl?: string | null
}

/**
 * Hero editorial a sangre: la foto de un producto real del catálogo sirve de
 * fondo con un velo cálido que garantiza el contrate del titular. Si aún no
 * hay imagen disponible (o caduca la URL firmada), cae al degradado cálido
 * del sistema de diseño.
 */
export const HomeHero = ({ imageUrl }: HomeHeroProps) => {
  const [imageFailed, setImageFailed] = useState(false)
  const hasImage = Boolean(imageUrl) && !imageFailed

  return (
    <section
      className={
        hasImage
          ? 'relative isolate flex min-h-[62svh] items-center overflow-hidden border-b border-border lg:min-h-[76svh]'
          : 'relative isolate overflow-hidden border-b border-border bg-gradient-to-b from-accent/10 via-background to-background'
      }
    >
      {hasImage ? (
        <>
          <img
            src={imageUrl ?? undefined}
            alt=""
            aria-hidden
            fetchPriority="high"
            onError={() => setImageFailed(true)}
            className="absolute inset-0 -z-10 size-full object-cover"
          />
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/85 to-background/40 lg:bg-gradient-to-r lg:from-background lg:via-background/80 lg:to-background/20"
          />
        </>
      ) : null}

      <Container
        className={
          hasImage
            ? 'relative py-16 lg:py-24'
            : 'relative py-20 text-center lg:py-28'
        }
      >
        <div className={hasImage ? 'max-w-2xl' : 'mx-auto max-w-3xl'}>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/90 px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur-sm">
            <Sparkles className="size-3.5 text-accent" />
            Bienvenido a {APP_NAME}
          </span>
          <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Piezas que{' '}
            <span className="relative inline-block">
              <span className="relative z-10 text-accent-foreground">destacan</span>
              <span className="absolute inset-x-0 bottom-1 z-0 h-3 rounded-sm bg-accent/60" aria-hidden />
            </span>{' '}
            por su calidad.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Explora el catálogo, añade tus favoritos al carrito y completa tu compra
            en pocos pasos. Una experiencia simple, rápida y elegante.
          </p>
          <div
            className={
              hasImage
                ? 'mt-8 flex flex-wrap items-center gap-3'
                : 'mt-8 flex flex-wrap items-center justify-center gap-3'
            }
          >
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
        </div>
      </Container>
    </section>
  )
}