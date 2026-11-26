import { useEffect, useState, type FormEvent } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert } from '@/components/ui/alert'
import { authApi } from '../api/auth-api'
import { forgotPasswordSchema, type ForgotPasswordForm } from '../schemas/auth'
import { ApiError } from '@/types'

interface ForgotPasswordDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Flujo de recuperación en 2 pasos.
 * En desarrollo el backend devuelve el token en la respuesta (en producción se
 * enviaría por email).
 */
export const ForgotPasswordDialog = ({ open, onOpenChange }: ForgotPasswordDialogProps) => {
  const [step, setStep] = useState<'email' | 'reset'>('email')
  const [token, setToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [serverError, setServerError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState } = useForm<ForgotPasswordForm>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  })

  useEffect(() => {
    if (!open) {
      setStep('email')
      setToken('')
      setNewPassword('')
      setServerError(null)
      setDone(false)
    }
  }, [open])

  const requestReset = handleSubmit(async (values) => {
    setServerError(null)
    setLoading(true)
    try {
      const res = await authApi.forgotPassword(values)
      setToken(res.token)
      setStep('reset')
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'No se pudo solicitar el restablecimiento.')
    } finally {
      setLoading(false)
    }
  })

  const doReset = async (event: FormEvent) => {
    event.preventDefault()
    setServerError(null)
    setLoading(true)
    try {
      await authApi.resetPassword({ token, password: newPassword })
      setDone(true)
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'No se pudo restablecer la contraseña.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Recuperar contraseña</DialogTitle>
          <DialogDescription>
            {done
              ? 'Tu contraseña se actualizó correctamente.'
              : step === 'email'
                ? 'Introduce tu email y te enviaremos las instrucciones.'
                : 'Introduce tu nueva contraseña.'}
          </DialogDescription>
        </DialogHeader>

        {serverError ? <Alert variant="destructive">{serverError}</Alert> : null}

        {done ? (
          <DialogFooter>
            <Button onClick={() => onOpenChange(false)}>Listo</Button>
          </DialogFooter>
        ) : step === 'email' ? (
          <form onSubmit={requestReset} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="forgot-email">Email</Label>
              <Input id="forgot-email" type="email" aria-invalid={Boolean(formState.errors.email)} {...register('email')} />
              {formState.errors.email ? (
                <p className="text-xs text-destructive">{formState.errors.email.message}</p>
              ) : null}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" loading={loading}>Enviar</Button>
            </DialogFooter>
          </form>
        ) : (
          <form onSubmit={doReset} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="reset-token">Token de recuperación</Label>
              <Input id="reset-token" value={token} onChange={(e) => setToken(e.target.value)} />
              <p className="text-xs text-muted-foreground">
                En desarrollo el backend devuelve este token; en producción llegaría por email.
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reset-password">Nueva contraseña</Label>
              <Input
                id="reset-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setStep('email')}>
                Atrás
              </Button>
              <Button type="submit" loading={loading} disabled={!newPassword}>
                Restablecer
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}