import { AlertTriangle, RefreshCw } from 'lucide-react'
import { ApiError } from '@/types'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

interface ErrorBoxProps {
  error: unknown
  onRetry?: () => void
  className?: string
}

const readableMessage = (error: unknown): string => {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error) return error.message
  return 'Ocurrió un error inesperado.'
}

export const ErrorBox = ({ error, onRetry, className }: ErrorBoxProps) => {
  const fieldErrors =
    error instanceof ApiError && Object.keys(error.errors).length > 0
      ? error.errors
      : null

  return (
    <Alert variant="destructive" className={className}>
      <AlertTriangle className="size-4" />
      <AlertTitle>Algo salió mal</AlertTitle>
      <AlertDescription className="mt-1 space-y-1">
        <p>{readableMessage(error)}</p>
        {fieldErrors ? (
          <ul className="list-disc pl-5">
            {Object.entries(fieldErrors).map(([field, message]) => (
              <li key={field}>{message}</li>
            ))}
          </ul>
        ) : null}
        {onRetry ? (
          <Button variant="outline" size="sm" className="mt-2" onClick={onRetry}>
            <RefreshCw className="size-4" />
            Reintentar
          </Button>
        ) : null}
      </AlertDescription>
    </Alert>
  )
}