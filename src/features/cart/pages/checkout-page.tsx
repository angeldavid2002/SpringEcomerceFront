import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Check, CreditCard, MapPin, Plus } from 'lucide-react'
import { Container } from '@/components/common/container'
import { FormField } from '@/components/common/form-field'
import { Breadcrumbs } from '@/components/common/breadcrumbs'
import { EmptyState } from '@/components/common/empty-state'
import { ErrorBox } from '@/components/common/error-box'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/toast'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { useAddresses, useCreateAddress } from '@/features/user'
import { useCreateOrder, useAddOrderItem, usePayOrder } from '@/features/orders'
import { useCart } from '../hooks/use-cart'
import { formatMoney } from '@/lib/format'
import { ApiError } from '@/types'
import { cn } from '@/lib/cn'

const addressSchema = z.object({
  street: z.string().min(1, 'La calle es obligatoria').max(255),
  city: z.string().min(1, 'La ciudad es obligatoria').max(255),
  state: z.string().max(255).optional().or(z.literal('')),
  zipCode: z.string().max(255).optional().or(z.literal('')),
  country: z.string().min(1, 'El país es obligatorio').max(255),
})

type AddressForm = z.infer<typeof addressSchema>

type AddressMode = { kind: 'existing'; id: number } | { kind: 'new' }

export const CheckoutPage = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { items, total, count, clear } = useCart()
  const addresses = useAddresses()
  const createAddress = useCreateAddress()
  const createOrder = useCreateOrder()
  const addItem = useAddOrderItem()
  const payOrder = usePayOrder()
  const { success, error: toastError } = useToast()

  const addressList = addresses.data ?? []
  const [mode, setMode] = useState<AddressMode>({ kind: 'new' })
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  useEffect(() => {
    const data = addresses.data
    if (mode.kind === 'new' && data && data.length > 0) {
      setMode({ kind: 'existing', id: data[0].id })
    }
  }, [addresses.data, mode.kind])

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    defaultValues: { street: '', city: '', state: '', zipCode: '', country: '' },
  })

  const submitNewAddress = handleSubmit(async (values) => {
    if (!user) return
    setServerError(null)
    try {
      const created = await createAddress.mutateAsync({
        userId: user.id,
        body: {
          street: values.street,
          city: values.city,
          state: values.state || undefined,
          zipCode: values.zipCode || undefined,
          country: values.country,
        },
      })
      setMode({ kind: 'existing', id: created.id })
      success('Dirección añadida')
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'No se pudo guardar la dirección.')
    }
  })

  const placeOrder = async (pay: boolean) => {
    if (!user) return
    setServerError(null)

    if (items.length === 0) {
      setServerError('Tu carrito está vacío.')
      return
    }

    setSubmitting(true)
    try {
      const addressId: number | null =
        mode.kind === 'existing' ? mode.id : createAddress.data?.id ?? null
      if (addressId === null) {
        setSubmitting(false)
        setServerError('Guarda o selecciona una dirección de envío.')
        return
      }

      const order = await createOrder.mutateAsync({ userId: user.id, addressId })
      for (const item of items) {
        await addItem.mutateAsync({
          orderId: order.id,
          body: { productId: item.productId, quantity: item.quantity },
        })
      }

      clear()

      if (pay) {
        try {
          await payOrder.mutateAsync(order.id)
          success('Pedido pagado', `Pedido #${order.id}`)
        } catch (err) {
          toastError(
            'Pedido creado, pago pendiente',
            err instanceof ApiError ? err.message : 'No se pudo completar el pago.',
          )
        }
      } else {
        success('Pedido creado', `Pedido #${order.id}`)
      }

      navigate(`/orders/${order.id}`)
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : 'No se pudo crear el pedido.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (count === 0) {
    return (
      <Container className="py-16">
        <EmptyState
          title="No hay nada que pagar"
          description="Añade productos al carrito antes de continuar."
          action={
            <Button asChild className="mt-2">
              <Link to="/products">Ir al catálogo</Link>
            </Button>
          }
        />
      </Container>
    )
  }

  return (
    <Container className="py-8">
      <Breadcrumbs
        className="mb-4"
        items={[
          { label: 'Inicio', to: '/' },
          { label: 'Carrito', to: '/cart' },
          { label: 'Checkout' },
        ]}
      />

      <header className="mb-6 space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight">Checkout</h1>
        <p className="text-sm text-muted-foreground">
          Elige una dirección de envío y confirma tu pedido.
        </p>
      </header>

      {serverError ? (
        <div className="mb-6">
          <ErrorBox error={new ApiError(0, serverError)} />
        </div>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-8">
          {/* Dirección */}
          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <MapPin className="size-4 text-accent-foreground" />
              Dirección de envío
            </h2>

            {addressList.length > 0 ? (
              <ul className="grid gap-2 sm:grid-cols-2">
                {addressList.map((address) => {
                  const selected = mode.kind === 'existing' && mode.id === address.id
                  return (
                    <li key={address.id}>
                      <button
                        type="button"
                        onClick={() => setMode({ kind: 'existing', id: address.id })}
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
            ) : null}

            <AddAddressForm
              open={mode.kind === 'new'}
              onOpenNew={() => setMode({ kind: 'new' })}
              onCancelNew={() => {
                const first = addressList[0]
                if (first) setMode({ kind: 'existing', id: first.id })
              }}
              register={register}
              errors={errors}
              onSubmit={submitNewAddress}
              loading={createAddress.isPending}
              hasAddresses={addressList.length > 0}
            />
          </section>

          {/* Resumen de artículos */}
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">Resumen ({count})</h2>
            <ul className="divide-y divide-border border-y border-border text-sm">
              {items.map((item) => (
                <li key={item.lineKey} className="flex items-center justify-between gap-4 py-3">
                  <span className="min-w-0 flex-1 truncate">
                    {item.name}
                    <span className="text-muted-foreground"> × {item.quantity}</span>
                  </span>
                  <span className="tabular-nums">{formatMoney(item.subtotal)}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Total y acciones */}
        <aside className="h-fit space-y-4 rounded-lg border border-border bg-card p-6 lg:sticky lg:top-24">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <span className="font-medium">Total a pagar</span>
            <span className="font-display text-2xl font-semibold tabular-nums">{formatMoney(total)}</span>
          </div>
          <Button
            size="lg"
            className="w-full"
            loading={submitting}
            onClick={() => placeOrder(true)}
          >
            <CreditCard className="size-4" />
            Pagar ahora
          </Button>
          <Button
            variant="outline"
            className="w-full"
            disabled={submitting}
            onClick={() => placeOrder(false)}
          >
            Crear pedido sin pagar
          </Button>
          <p className="text-xs text-muted-foreground">
            Podrás revisar y pagar el pedido más tarde desde “Mis pedidos”.
          </p>
        </aside>
      </div>
    </Container>
  )
}

interface AddAddressFormProps {
  open: boolean
  onOpenNew: () => void
  onCancelNew: () => void
  register: ReturnType<typeof useForm<AddressForm>>['register']
  errors: ReturnType<typeof useForm<AddressForm>>['formState']['errors']
  onSubmit: () => void
  loading: boolean
  hasAddresses: boolean
}

const AddAddressForm = ({
  open,
  onOpenNew,
  onCancelNew,
  register,
  errors,
  onSubmit,
  loading,
  hasAddresses,
}: AddAddressFormProps) => {
  if (!open) {
    return (
      <Button variant="outline" size="sm" onClick={onOpenNew}>
        <Plus className="size-4" />
        {hasAddresses ? 'Usar otra dirección' : 'Añadir dirección'}
      </Button>
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-lg border border-border bg-muted/30 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Nueva dirección</h3>
        {hasAddresses ? (
          <Button type="button" variant="ghost" size="sm" onClick={onCancelNew}>
            Cancelar
          </Button>
        ) : null}
      </div>
      <FormField label="Calle" htmlFor="street" error={errors.street?.message} required>
        <Input id="street" autoComplete="street-address" aria-invalid={Boolean(errors.street)} {...register('street')} />
      </FormField>
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Ciudad" htmlFor="city" error={errors.city?.message} required>
          <Input id="city" autoComplete="address-level2" aria-invalid={Boolean(errors.city)} {...register('city')} />
        </FormField>
        <FormField label="Estado/Provincia" htmlFor="state" error={errors.state?.message}>
          <Input id="state" autoComplete="address-level1" {...register('state')} />
        </FormField>
        <FormField label="Código postal" htmlFor="zipCode" error={errors.zipCode?.message}>
          <Input id="zipCode" autoComplete="postal-code" {...register('zipCode')} />
        </FormField>
        <FormField label="País" htmlFor="country" error={errors.country?.message} required>
          <Input id="country" autoComplete="country-name" aria-invalid={Boolean(errors.country)} {...register('country')} />
        </FormField>
      </div>
      <Button type="submit" loading={loading}>
        Guardar dirección
      </Button>
    </form>
  )
}