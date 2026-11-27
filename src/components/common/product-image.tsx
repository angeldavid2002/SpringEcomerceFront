import { ImageOff } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/cn'
import { isUsableImageUrl } from '@/lib/product-image-url'

interface ProductImageProps {
  src?: string | null
  alt: string
  className?: string
  ratio?: 'square' | 'portrait'
}

/** Imagen de producto con placeholder accesible si falta la URL o falla la carga. */
export const ProductImage = ({
  src,
  alt,
  className,
  ratio = 'square',
}: ProductImageProps) => {
  const [failed, setFailed] = useState(false)
  const usableSrc = isUsableImageUrl(src) ? src : null
  const showFallback = !usableSrc || failed

  return (
    <div
      className={cn(
        'relative flex items-center justify-center overflow-hidden bg-muted text-muted-foreground',
        ratio === 'square' ? 'aspect-square' : 'aspect-[4/5]',
        className,
      )}
    >
      {showFallback ? (
        <div className="flex flex-col items-center gap-1" aria-label={`Sin imagen de ${alt}`}>
          <ImageOff className="size-8" aria-hidden />
          <span className="text-xs">Sin imagen</span>
        </div>
      ) : (
        <img
          src={usableSrc ?? undefined}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="size-full object-cover transition-transform duration-300"
        />
      )}
    </div>
  )
}