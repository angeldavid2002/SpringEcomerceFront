import type { UseFormRegister, FieldErrors } from 'react-hook-form'
import { Check, MapPin, Plus } from 'lucide-react'
import { FormField } from '@/components/common/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Address } from '@/features/user/types'
import { cn } from '@/lib/cn'

type AddressForm = {
  street: string
  city: string
  state?: string
  zipCode?: string
  country: string
}

/** Dirección elegida para el pedido: una existente o una nueva por crear. */
export type AddressMode = { kind: 'existing'; id: number } | { kind: 'new' }

interface CheckoutAddressSectionProps {
  addresses: Address[]
  mode: AddressMode
  onSelect: (id: number) => void
  onOpenNew: () => void
  onCancelNew: () => void
  register: UseFormRegister<AddressForm>
  errors: FieldErrors<AddressForm>
  onSubmit: () => void
  saving: boolean
}

/** Sección "Dirección de envío": selector de direcciones + formulario de alta. */
export const CheckoutAddressSection = ({
  addresses,
  mode,
  onSelect,
  onOpenNew,
  onCancelNew,
  register,
  errors,
  onSubmit,
  saving,
}: CheckoutAddressSectionProps) => {
  const hasAddresses = addresses.length > 0

  return (
    <section className="space-y-4">
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <MapPin className="size-4 text-accent-foreground" />
        Dirección de envío
      </h2>

      {hasAddresses ? <AddressPicker
        addresses={addresses}
        selectedId={mode.kind === 'existing' ? mode.id : null}
        onSelect={onSelect}
      /> : null}

      {mode.kind === 'new' ? (
        <NewAddressForm
          onCancelNew={onCancelNew}
          register={register}
          errors={errors}
          onSubmit={onSubmit}
          saving={saving}
          hasAddresses={hasAddresses}
        />
      ) : (
        <Button variant="outline" size="sm" onClick={onOpenNew}>
          <Plus className="size-4" />
          {hasAddresses ? 'Usar otra dirección' : 'Añadir dirección'}
        </Button>
      )}
    </section>
  )
}

interface AddressPickerProps {
  addresses: Address[]
  selectedId: number | null
  onSelect: (id: number) => void
}

const AddressPicker = ({ addresses, selectedId, onSelect }: AddressPickerProps) => (
  <ul className="grid gap-2 sm:grid-cols-2">
    {addresses.map((address) => {
      const selected = selectedId === address.id
      return (
        <li key={address.id}>
          <button
            type="button"
            onClick={() => onSelect(address.id)}
            aria-pressed={selected}
            className={cn(
              'w-full rounded-lg border p-4 text-left text-sm transition-colors',
              selected
                ? 'border-accent bg-accent/10'
                : 'border-border bg-card hover:border-muted-foreground/40',
            )}
          >
            <span className="flex items-start justify-between gap-2">
              <span className="space-y-0.5">
                <span className="block font-medium">{address.street}</span>
                <span className="block text-muted-foreground">
                  {address.city}
                  {address.state ? `, ${address.state}` : ''} · {address.zipCode}
                </span>
                <span className="block text-muted-foreground">{address.country}</span>
              </span>
              {selected ? <Check className="size-4 shrink-0 text-accent-foreground" /> : null}
            </span>
          </button>
        </li>
      )
    })}
  </ul>
)

interface NewAddressFormProps {
  onCancelNew: () => void
  register: UseFormRegister<AddressForm>
  errors: FieldErrors<AddressForm>
  onSubmit: () => void
  saving: boolean
  hasAddresses: boolean
}

const NewAddressForm = ({
  onCancelNew,
  register,
  errors,
  onSubmit,
  saving,
  hasAddresses,
}: NewAddressFormProps) => (
  <form
    onSubmit={onSubmit}
    className="space-y-4 rounded-lg border border-border bg-muted/30 p-4"
  >
    <div className="flex items-center justify-between">
      <h3 className="text-sm font-medium">Nueva dirección</h3>
      {hasAddresses ? (
        <Button type="button" variant="ghost" size="sm" onClick={onCancelNew}>
          Cancelar
        </Button>
      ) : null}
    </div>

    <FormField label="Calle" htmlFor="street" error={errors.street?.message} required>
      <Input
        id="street"
        autoComplete="street-address"
        aria-invalid={Boolean(errors.street)}
        {...register('street')}
      />
    </FormField>

    <div className="grid gap-3 sm:grid-cols-2">
      <FormField label="Ciudad" htmlFor="city" error={errors.city?.message} required>
        <Input
          id="city"
          autoComplete="address-level2"
          aria-invalid={Boolean(errors.city)}
          {...register('city')}
        />
      </FormField>
      <FormField label="Estado/Provincia" htmlFor="state" error={errors.state?.message}>
        <Input id="state" autoComplete="address-level1" {...register('state')} />
      </FormField>
      <FormField label="Código postal" htmlFor="zipCode" error={errors.zipCode?.message}>
        <Input id="zipCode" autoComplete="postal-code" {...register('zipCode')} />
      </FormField>
      <FormField label="País" htmlFor="country" error={errors.country?.message} required>
        <Input
          id="country"
          autoComplete="country-name"
          aria-invalid={Boolean(errors.country)}
          {...register('country')}
        />
      </FormField>
    </div>

    <Button type="submit" loading={saving}>
      Guardar dirección
    </Button>
  </form>
)