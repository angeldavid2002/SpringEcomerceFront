import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { newsletterSchema, type NewsletterValues } from './schemas/newsletter'

/**
 * Suscripción al boletín de la tienda. Es una demo de portafolio: no envía
 * datos a ningún servidor, solo valida y confirma en cliente.
 */
export const NewsletterForm = () => {
  const [subscribed, setSubscribed] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterValues>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: '' },
  })

  const onSubmit = handleSubmit(() => {
    setSubscribed(true)
    reset()
  })

  if (subscribed) {
    return (
      <p
        role="status"
        className="flex items-center gap-2 rounded-lg border border-success/40 bg-success/10 px-3 py-2 text-sm text-foreground"
      >
        <Check className="size-4 text-success" aria-hidden />
        ¡Listo! Te avisaremos de las novedades (demo).
      </p>
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-2" noValidate>
      <Label htmlFor="newsletter-email">Suscríbete a las novedades</Label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Mail
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            id="newsletter-email"
            type="email"
            autoComplete="email"
            placeholder="tu@email.com"
            className="pl-9"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'newsletter-email-error' : undefined}
            {...register('email')}
          />
        </div>
        <Button type="submit" variant="secondary" loading={isSubmitting}>
          Suscribirme
        </Button>
      </div>
      {errors.email ? (
        <p
          id="newsletter-email-error"
          role="alert"
          className="text-xs text-destructive"
        >
          {errors.email.message}
        </p>
      ) : null}
      <p className="text-xs text-muted-foreground">
        Proyecto de portafolio: la suscripción es una demostración, no se envían datos.
      </p>
    </form>
  )
}