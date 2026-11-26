import { Inbox } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface EmptyStateProps {
  title?: string
  description?: string
  icon?: ReactNode
  action?: ReactNode
  className?: string
}

export const EmptyState = ({
  title = 'Sin resultados',
  description = 'Todavía no hay nada que mostrar aquí.',
  icon,
  action,
  className,
}: EmptyStateProps) => (
  <div
    className={cn(
      'flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border px-6 py-12 text-center',
      className,
    )}
  >
    <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
      {icon ?? <Inbox className="size-6" />}
    </div>
    <div className="space-y-1">
      <p className="font-medium">{title}</p>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
    {action}
  </div>
)