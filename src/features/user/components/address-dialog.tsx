import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { FormField } from '@/components/common/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { addressSchema, type AddressForm } from '../schemas/address'
import type { Address } from '../types'

interface AddressDialogProps {
  open: boolean
  /** Dirección a editar; `null` crea una nueva. */
  address: Address | null
  onClose: () => void
  onSubmit: (values: AddressForm) => void
  loading: boolean
}

/** Diálogo de alta/edición de una dirección de envío. */
export const AddressDialog = ({
  open,
  address,
  onClose,
  onSubmit,
  loading,
}: AddressDialogProps) => {
  const form = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    defaultValues: { street: '', city: '', state: '', zipCode: '', country: '' },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        street: address?.street ?? '',
        city: address?.city ?? '',
        state: address?.state ?? '',
        zipCode: address?.zipCode ?? '',
        country: address?.country ?? '',
      })
    }
  }, [open, address, form])

  const errors = form.formState.errors

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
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