import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowRight, Pause, Play, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Container } from '@/components/common/container'
import { cn } from '@/lib/cn'
import { isUsableImageUrl } from '@/lib/product-image-url'
import { APP_NAME } from '@/lib/brand'

interface HomeHeroProps {
  /** Fotos reales del catálogo (URLs firmadas del bucket) para el carrusel. */
  images: string[]
}

const SLIDE_MS = 6000

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

interface Slide {
  src: string
  /** Posición original en `images`, para marcarla como fallida sin pisar otras. */
  origin: number
}

/**
 * Hero editorial a sangre con carrusel de fondo: las fotos reales de productos
 * del catálogo rotan con fundido cruzado sobre un velo cálido que garantiza el
 * contraste del titular. Control de pausa y puntos para no atrapar a quien
 * prefiera quieto; con `prefers-reduced-motion` arranca en pausa. Las fotos
 * cuya URL falla (caducan a los 30 min) se descartan del carrusel; si no queda
 * ninguna, el hero cae al degradado cálido.
 */
export const HomeHero = ({ images }: HomeHeroProps) => {
  const slides = useMemo<Slide[]>(
    () =>
      images
        .filter(isUsableImageUrl)
        .map((src, origin) => ({ src, origin })),
    [images],
  )
  const [failedOrigins, setFailedOrigins] = useState<number[]>([])
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(prefersReducedMotion)

  // Solo se muestran y cuentan las fotos que cargan: los puntos del control
  // numeran esta lista, no la original, para no enseñar huecos.
  const visibleSlides = useMemo(
    () => slides.filter((slide) => !failedOrigins.includes(slide.origin)),
    [slides, failedOrigins],
  )

  const activeIndex = Math.min(index, Math.max(visibleSlides.length - 1, 0))
  const showControls = visibleSlides.length > 1

  const advance = useCallback(() => {
    setIndex((current) => (current + 1) % Math.max(visibleSlides.length, 1))
  }, [visibleSlides.length])

  useEffect(() => {
    if (paused || !showControls) return
    const timer = setInterval(advance, SLIDE_MS)
    return () => clearInterval(timer)
  }, [paused, showControls, advance])

  const handleSlideError = (origin: number) =>
    setFailedOrigins((current) =>
      current.includes(origin) ? current : [...current, origin],
    )

  const hasImage = visibleSlides.length > 0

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
          {visibleSlides.map((slide, position) => (
            <img
              key={slide.src}
              src={slide.src}
              alt=""
              aria-hidden
              fetchPriority={position === 0 ? 'high' : 'low'}
              onError={() => handleSlideError(slide.origin)}
              className={cn(
                'absolute inset-0 -z-10 size-full object-cover transition-opacity duration-1000',
                position === activeIndex ? 'opacity-100' : 'opacity-0',
              )}
            />
          ))}
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/85 to-background/40 lg:bg-gradient-to-r lg:from-background lg:via-background/80 lg:to-background/20"
          />
        </>
      ) : null}

      <Container
        className={
          hasImage ? 'relative py-16 lg:py-24' : 'relative py-20 text-center lg:py-28'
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

      {hasImage && showControls ? (
        <div className="absolute bottom-4 right-4 z-10 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={
              paused ? 'Reanudar el carrusel de fondo' : 'Pausar el carrusel de fondo'
            }
            className="flex size-8 items-center justify-center rounded-full border border-border bg-card/80 text-muted-foreground shadow-sm backdrop-blur-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
          </button>
          <div className="flex items-center gap-1.5">
            {visibleSlides.map((slide, position) => (
              <button
                key={slide.src}
                type="button"
                onClick={() => {
                  setIndex(position)
                  setPaused(true)
                }}
                aria-label={`Ver imagen ${position + 1} de ${visibleSlides.length}`}
                aria-current={position === activeIndex}
                className={cn(
                  'size-2 rounded-full border border-border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  position === activeIndex ? 'bg-accent' : 'bg-card/70 hover:bg-card',
                )}
              />
            ))}
          </div>
        </div>
      ) : null}
    </section>
  )
}