import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Container } from '@/components/common/container'
import { FormField } from '@/components/common/form-field'
import { Breadcrumbs } from '@/components/common/breadcrumbs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Alert } from '@/components/ui/alert'
import { useRegister } from '../hooks/use-auth'
import { registerSchema, type RegisterForm } from '../schemas/auth'
import { ApiError } from '@/types'

export const RegisterPage = () => {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next') || '/'
  const register = useRegister()
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register: registerField,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', lastName: '', email: '', password: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null)
    try {
      await register.mutateAsync(values)
      navigate(next, { replace: true })
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'No se pudo crear la cuenta.'
      setServerError(message)
    }
  })

  return (
    <Container className="flex min-h-[70vh] flex-col items-center justify-center gap-6 py-12">
      <Breadcrumbs
        className="w-full max-w-sm"
        items={[
          { label: 'Inicio', to: '/' },
          { label: 'Crear cuenta' },
        ]}
      />

      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-semibold">Crear cuenta</h1>
          <p className="text-sm text-muted-foreground">
            Regístrate para empezar a comprar.
          </p>
        </div>

        {serverError ? <Alert variant="destructive">{serverError}</Alert> : null}

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Nombre" htmlFor="name" error={errors.name?.message}>
              <Input id="name" autoComplete="given-name" aria-invalid={Boolean(errors.name)} {...registerField('name')} />
            </FormField>
            <FormField label="Apellido" htmlFor="lastName" error={errors.lastName?.message}>
              <Input id="lastName" autoComplete="family-name" aria-invalid={Boolean(errors.lastName)} {...registerField('lastName')} />
            </FormField>
          </div>
          <FormField label="Email" htmlFor="email" error={errors.email?.message} required>
            <Input id="email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} {...registerField('email')} />
          </FormField>
          <FormField
            label="Contraseña"
            htmlFor="password"
            error={errors.password?.message}
            hint="Mínimo 6 caracteres."
            required
          >
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              {...registerField('password')}
            />
          </FormField>
          <Button type="submit" className="w-full" loading={register.isPending || isSubmitting}>
            Crear cuenta
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="font-medium text-foreground hover:underline">
            Inicia sesión
          </Link>
        </p>
      </div>
    </Container>
  )
}