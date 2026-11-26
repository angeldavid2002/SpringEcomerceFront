import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { MailCheck, MapPin, Plus } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { Container } from '@/components/common/container'
import { FormField } from '@/components/common/form-field'
import { Breadcrumbs } from '@/components/common/breadcrumbs'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import { EmptyState } from '@/components/common/empty-state'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/toast'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { authApi } from '@/features/auth/api/auth-api'
import { errorMessage } from '@/lib/error-message'
import {
  useAddresses,
  useCreateAddress,
  useDeleteAddress,
  useUpdateAddress,
  useUpdateProfile,
} from '../hooks/use-user'
import { profileSchema, type ProfileForm } from '../schemas/profile'
import type { AddressForm } from '../schemas/address'
import { AddressDialog } from '../components/address-dialog'
import { AddressList } from '../components/address-list'
import type { Address } from '../types'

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
  const [editingAddress, setEditingAddress] = useState<Address | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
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

  const closeAddressDialog = () => {
    setDialogOpen(false)
    setEditingAddress(null)
  }

  const saveProfile = profileForm.handleSubmit(async (values) => {
    try {
      await updateProfile.mutateAsync({
        name: values.name || '',
        lastName: values.lastName || '',
        email: values.email,
      })
      success('Perfil actualizado')
    } catch (err) {
      toastError('No se pudo guardar', errorMessage(err, ''))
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
      toastError('No se pudo verificar', errorMessage(err, ''))
    } finally {
      setVerifying(false)
    }
  }

  const submitAddress = async (values: AddressForm) => {
    const body = {
      street: values.street,
      city: values.city,
      state: values.state || undefined,
      zipCode: values.zipCode || undefined,
      country: values.country,
    }
    try {
      if (editingAddress) {
        await updateAddress.mutateAsync({ id: editingAddress.id, body })
      } else if (user) {
        await createAddress.mutateAsync({ userId: user.id, body })
      }
      success('Dirección guardada')
      closeAddressDialog()
    } catch (err) {
      toastError('No se pudo guardar', errorMessage(err, ''))
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteAddress.mutateAsync(deleteTarget.id)
      success('Dirección eliminada')
    } catch (err) {
      toastError('No se pudo eliminar', errorMessage(err, ''))
    } finally {
      setDeleteTarget(null)
    }
  }

  const addressList = addresses.data ?? []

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
                onClick={() => {
                  setEditingAddress(null)
                  setDialogOpen(true)
                }}
              >
                <Plus className="size-4" />
                Añadir dirección
              </Button>
            </div>

            {addressList.length === 0 ? (
              <EmptyState
                icon={<MapPin className="size-6" />}
                title="Sin direcciones"
                description="Añade una dirección para agilizar tus pedidos."
              />
            ) : (
              <AddressList
                addresses={addressList}
                onEdit={(address) => {
                  setEditingAddress(address)
                  setDialogOpen(true)
                }}
                onDelete={setDeleteTarget}
              />
            )}
          </div>
        </TabsContent>
      </Tabs>

      <AddressDialog
        open={dialogOpen}
        address={editingAddress}
        onClose={closeAddressDialog}
        onSubmit={submitAddress}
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
        onConfirm={confirmDelete}
      />
    </Container>
  )
}