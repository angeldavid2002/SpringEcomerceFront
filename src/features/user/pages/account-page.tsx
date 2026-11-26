import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { MailCheck, MapPin, Pencil, Plus, Trash2 } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { Container } from '@/components/common/container'
import { FormField } from '@/components/common/form-field'
import { Breadcrumbs } from '@/components/common/breadcrumbs'
import { EmptyState } from '@/components/common/empty-state'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import { useToast } from '@/components/ui/toast'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { authApi } from '@/features/auth/api/auth-api'
import {
  useAddresses,
  useCreateAddress,
  useDeleteAddress,
  useUpdateAddress,
  useUpdateProfile,
} from '../hooks/use-user'
import { addressSchema, type AddressForm } from '../schemas/address'
import { profileSchema, type ProfileForm } from '../schemas/profile'
import type { Address } from '../types'
import { ApiError } from '@/types'

export const AccountPage = () => {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const { success, error: toastError } = useToast()

  const updateProfile = useUpdateProfile()
  const addresses = useAddresses()
  const createAddress = useCreateAddress()
  const updateAddress = useUpdateAddress()
  const deleteAddress = useDeleteAddress()

  const [verifying, setVerifying] = useState(false)
  const [addressDialog, setAddressDialog] = useState<{ open: boolean; address: Address | null }>({
    open: false,
    address: null,
  })
  const [deleteTarget, setDeleteTarget] = useState<Address | null>(null)

  const profileForm = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: '', lastName: '', email: '' },
  })

  useEffect(() => {
    if (user) {
      profileForm.reset({
        name: user.name ?? '',
        lastName: user.lastName ?? '',
        email: user.email ?? '',
      })
    }
  }, [user, profileForm])

  const saveProfile = profileForm.handleSubmit(async (values) => {
    try {
      await updateProfile.mutateAsync({
        name: values.name || '',
        lastName: values.lastName || '',
        email: values.email,
      })
      success('Perfil actualizado')
    } catch (err) {
      toastError('No se pudo guardar', err instanceof ApiError ? err.message : undefined)
    }
  })

  const verifyEmail = async () => {
    setVerifying(true)
    try {
      const { token } = await authApi.verifyEmail()
      if (token) await authApi.confirmVerifyEmail({ token })
      await queryClient.invalidateQueries({ queryKey: ['auth', 'me'] })
      await queryClient.invalidateQueries({ queryKey: ['user'] })
      success('Email verificado', 'Tu correo ya está confirmado.')
    } catch (err) {
      toastError('No se pudo verificar', err instanceof ApiError ? err.message : undefined)
    } finally {
      setVerifying(false)
    }
  }

  return (
    <Container className="py-8">
      <Breadcrumbs
        className="mb-4"
        items={[
          { label: 'Inicio', to: '/' },
          { label: 'Mi cuenta' },
        ]}
      />

      <header className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">Mi cuenta</h1>
        {user ? (
          <Badge variant="secondary">
            {user.role === 'ADMIN' ? 'Administrador' : 'Cliente'}
          </Badge>
        ) : null}
        {user?.emailVerified ? (
          <Badge variant="success" className="gap-1">
            <MailCheck className="size-3" />
            Email verificado
          </Badge>
        ) : (
          <Button size="sm" variant="outline" loading={verifying} onClick={verifyEmail}>
            Verificar email
          </Button>
        )}
      </header>

      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile">Perfil</TabsTrigger>
          <TabsTrigger value="addresses">
            <MapPin className="size-4" />
            Direcciones
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <div className="max-w-md rounded-lg border border-border bg-card p-6">
            <form onSubmit={saveProfile} className="space-y-4" noValidate>
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Nombre" htmlFor="account-name" error={profileForm.formState.errors.name?.message}>
                  <Input id="account-name" {...profileForm.register('name')} />
                </FormField>
                <FormField label="Apellido" htmlFor="account-lastName" error={profileForm.formState.errors.lastName?.message}>
                  <Input id="account-lastName" {...profileForm.register('lastName')} />
                </FormField>
              </div>
              <FormField label="Email" htmlFor="account-email" error={profileForm.formState.errors.email?.message} required>
                <Input
                  id="account-email"
                  type="email"
                  aria-invalid={Boolean(profileForm.formState.errors.email)}
                  {...profileForm.register('email')}
                />
              </FormField>
              <Button type="submit" loading={updateProfile.isPending}>
                Guardar cambios
              </Button>
            </form>
          </div>
        </TabsContent>

        <TabsContent value="addresses">
          <div className="space-y-4">
            <div className="flex justify-end">
              <Button
                size="sm"
                onClick={() => setAddressDialog({ open: true, address: null })}
              >
                <Plus className="size-4" />
                Añadir dirección
              </Button>
            </div>

            {(addresses.data?.length ?? 0) === 0 ? (
              <EmptyState
                icon={<MapPin className="size-6" />}
                title="Sin direcciones"
                description="Añade una dirección para agilizar tus pedidos."
              />
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2">
                {addresses.data?.map((address) => (
                  <li
                    key={address.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-border bg-card p-4 text-sm"
                  >
                    <div className="space-y-0.5">
                      <p className="font-medium">{address.street}</p>
                      <p className="text-muted-foreground">
                        {address.city}
                        {address.state ? `, ${address.state}` : ''} · {address.zipCode}
                      </p>
                      <p className="text-muted-foreground">{address.country}</p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        aria-label="Editar dirección"
                        onClick={() => setAddressDialog({ open: true, address })}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        aria-label="Eliminar dirección"
                        onClick={() => setDeleteTarget(address)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <AddressDialog
        state={addressDialog}
        onClose={() => setAddressDialog({ open: false, address: null })}
        onSubmit={async (values) => {
          const body = {
            street: values.street,
            city: values.city,
            state: values.state || undefined,
            zipCode: values.zipCode || undefined,
            country: values.country,
          }
          try {
            if (addressDialog.address) {
              await updateAddress.mutateAsync({ id: addressDialog.address.id, body })
            } else if (user) {
              await createAddress.mutateAsync({ userId: user.id, body })
            }
            success('Dirección guardada')
            setAddressDialog({ open: false, address: null })
          } catch (err) {
            toastError('No se pudo guardar', err instanceof ApiError ? err.message : undefined)
          }
        }}
        loading={createAddress.isPending || updateAddress.isPending}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="¿Eliminar la dirección?"
        description="Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        destructive
        loading={deleteAddress.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return
          try {
            await deleteAddress.mutateAsync(deleteTarget.id)
            success('Dirección eliminada')
          } catch (err) {
            toastError('No se pudo eliminar', err instanceof ApiError ? err.message : undefined)
          } finally {
            setDeleteTarget(null)
          }
        }}
      />
    </Container>
  )
}

interface AddressDialogProps {
  state: { open: boolean; address: Address | null }
  onClose: () => void
  onSubmit: (values: AddressForm) => void
  loading: boolean
}

const AddressDialog = ({ state, onClose, onSubmit, loading }: AddressDialogProps) => {
  const form = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    defaultValues: { street: '', city: '', state: '', zipCode: '', country: '' },
  })
  const { address } = state

  useEffect(() => {
    if (state.open) {
      form.reset({
        street: address?.street ?? '',
        city: address?.city ?? '',
        state: address?.state ?? '',
        zipCode: address?.zipCode ?? '',
        country: address?.country ?? '',
      })
    }
  }, [state.open, address, form])

  const errors = form.formState.errors

  return (
    <Dialog open={state.open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{address ? 'Editar dirección' : 'Nueva dirección'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <FormField label="Calle" htmlFor="addr-street" error={errors.street?.message} required>
            <Input id="addr-street" aria-invalid={Boolean(errors.street)} {...form.register('street')} />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Ciudad" htmlFor="addr-city" error={errors.city?.message} required>
              <Input id="addr-city" aria-invalid={Boolean(errors.city)} {...form.register('city')} />
            </FormField>
            <FormField label="Estado" htmlFor="addr-state" error={errors.state?.message}>
              <Input id="addr-state" {...form.register('state')} />
            </FormField>
            <FormField label="Código postal" htmlFor="addr-zip" error={errors.zipCode?.message}>
              <Input id="addr-zip" {...form.register('zipCode')} />
            </FormField>
            <FormField label="País" htmlFor="addr-country" error={errors.country?.message} required>
              <Input id="addr-country" aria-invalid={Boolean(errors.country)} {...form.register('country')} />
            </FormField>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" loading={loading}>
              Guardar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}