import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/cn'

interface SpinnerProps {
  className?: string
  label?: string
}

export const Spinner = ({ className, label = 'Cargando' }: SpinnerProps) => (
  <span role="status" aria-live="polite" className="inline-flex items-center">
    <Loader2 className={cn('size-5 animate-spin text-muted-foreground', className)} aria-hidden />
    <span className="sr-only">{label}</span>
  </span>
)