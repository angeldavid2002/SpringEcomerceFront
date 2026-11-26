import type { ReactNode } from 'react'
import { ErrorBox } from './error-box'
import { EmptyState } from './empty-state'

interface QueryLike {
  isPending: boolean
  isError: boolean
  error: unknown
}

interface QueryBoundaryProps {
  /** Estado de la query: isPending + error. */
  query: QueryLike
  isLoading?: boolean
  isEmpty?: boolean
  skeleton: ReactNode
  emptyTitle?: string
  emptyDescription?: string
  emptyIcon?: ReactNode
  emptyAction?: ReactNode
  onRetry?: () => void
  children: ReactNode
}

/**
 * Envoltorio estándar de estados: loading (skeleton), error, vacío o contenido.
 * Garantiza feedback coherente en todas las vistas (update-front).
 */
export const QueryBoundary = ({
  query,
  isLoading = false,
  isEmpty = false,
  skeleton,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  emptyAction,
  onRetry,
  children,
}: QueryBoundaryProps) => {
  const handleRetry = onRetry ?? (() => window.location.reload())

  if (isLoading || query.isPending) return <>{skeleton}</>
  if (query.isError) return <ErrorBox error={query.error} onRetry={handleRetry} />
  if (isEmpty)
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        icon={emptyIcon}
        action={emptyAction}
      />
    )
  return <>{children}</>
}