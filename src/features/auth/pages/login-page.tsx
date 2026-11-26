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
import { useLogin } from '../hooks/use-auth'
import { loginSchema, type LoginForm } from '../schemas/auth'
import { ApiError } from '@/types'
import { ForgotPasswordDialog } from '../components/forgot-password-dialog'

export const LoginPage = () => {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next') || '/'
  const login = useLogin()
  const [serverError, setServerError] = useState<string | null>(null)
  const [forgotOpen, setForgotOpen] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null)
    try {
      await login.mutateAsync(values)
      navigate(next, { replace: true })
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : 'No se pudo iniciar sesión.',
      )
    }
  })

  return (
    <Container className="flex min-h-[70vh] flex-col items-center justify-center gap-6 py-12">
      <Breadcrumbs
        className="w-full max-w-sm"
        items={[
          { label: 'Inicio', to: '/' },
          { label: 'Iniciar sesión' },
        ]}
      />

      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-semibold">Iniciar sesión</h1>
          <p className="text-sm text-muted-foreground">
            Accede a tu cuenta para continuar.
          </p>
        </div>

        {serverError ? <Alert variant="destructive">{serverError}</Alert> : null}

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <FormField label="Email" htmlFor="email" error={errors.email?.message} required>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              {...register('email')}
            />
          </FormField>
          <FormField
            label="Contraseña"
            htmlFor="password"
            error={errors.password?.message}
            required
          >
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              {...register('password')}
            />
          </FormField>
          <Button type="submit" className="w-full" loading={login.isPending || isSubmitting}>
            Entrar
          </Button>
        </form>

        <div className="flex flex-col items-center gap-3 text-sm text-muted-foreground">
          <button
            type="button"
            onClick={() => setForgotOpen(true)}
            className="hover:text-foreground hover:underline"
          >
            ¿Olvidaste tu contraseña?
          </button>
          <p>
            ¿No tienes cuenta?{' '}
            <Link to="/register" className="font-medium text-foreground hover:underline">
              Regístrate
            </Link>
          </p>
        </div>
      </div>

      <ForgotPasswordDialog open={forgotOpen} onOpenChange={setForgotOpen} />
    </Container>
  )
}