import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { isUsableImageUrl } from '@/lib/product-image-url'
import type { Category } from '@/features/categories'

interface CategoryTileProps {
  category: Category
  index: number
}

/**
 * Fondo cálido por categoría derivado del token ámbar del sistema de diseño:
 * misma familia de color, distinta intensidad según la posición. Es el fondo
 * de reserva cuando la categoría no tiene imagen en el bucket.
 */
const warmBackground = (index: number) => ({
  backgroundColor: `color-mix(in oklab, var(--accent) ${7 + index * 7}%, transparent)`,
})

/**
 * Tile de categoría del home: si la categoría tiene imagen en el bucket se
 * muestra a sangre con un velo cálido para garantizar el contraste del nombre;
 * si no la tiene (o su URL caduca), se mantiene el fondo cálido con tipografía
 * display. Ambos estados comparten composición.
 */
export const CategoryTile = ({ category, index }: CategoryTileProps) => {
  const [imageFailed, setImageFailed] = useState(false)
  const image = isUsableImageUrl(category.imageUrl) && !imageFailed ? category.imageUrl : null

  return (
    <Link
      to={`/products?category=${category.id}`}
      style={image ? undefined : warmBackground(index)}
      className="group relative flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-lg border border-border p-4 transition-colors hover:border-accent"
    >
      {image ? (
        <>
          <img
            src={image}
            alt=""
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <span
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/40 to-transparent"
          />
        </>
      ) : null}
      <ArrowUpRight
        className="relative size-5 self-end text-accent-foreground opacity-0 transition-opacity group-hover:opacity-100"
        aria-hidden
      />
      <span className="relative font-display text-lg font-semibold tracking-tight">
        {category.name}
      </span>
    </Link>
  )
}