import { Star } from 'lucide-react'
import { cn } from '@/lib/cn'

interface RatingProps {
  value: number | null | undefined
  size?: 'sm' | 'md'
  showValue?: boolean
  count?: number | null
  className?: string
}

/** Rating con estrellas en ámbar (color de señal). */
export const Rating = ({
  value,
  size = 'sm',
  showValue = false,
  count = null,
  className,
}: RatingProps) => {
  const rating = Math.round(Number(value ?? 0))
  const starSize = size === 'sm' ? 'size-3.5' : 'size-4'
  return (
    <div
      className={cn('flex items-center gap-1', className)}
      aria-label={`Calificación: ${Number(value ?? 0).toFixed(1)} de 5`}
    >
      <div className="flex items-center">
        {[0, 1, 2, 3, 4].map((i) => (
          <Star
            key={i}
            className={cn(
              starSize,
              i < rating ? 'fill-accent text-accent' : 'text-border',
            )}
            aria-hidden
          />
        ))}
      </div>
      {showValue ? (
        <span className="text-xs text-muted-foreground">
          {Number(value ?? 0).toFixed(1)}
          {count !== null ? ` (${count})` : ''}
        </span>
      ) : null}
    </div>
  )
}