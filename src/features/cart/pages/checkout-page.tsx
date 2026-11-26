import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CreditCard } from 'lucide-react'
import { Container } from '@/components/common/container'
import { Breadcrumbs } from '@/components/common/breadcrumbs'
import { EmptyState } from '@/components/common/empty-state'
import { ErrorBox } from '@/components/common/error-box'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/toast'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { useAddresses, useCreateAddress } from '@/features/user'
import { addressSchema, type AddressForm } from '@/features/user/schemas/address'
import { errorMessage } from '@/lib/error-message'
import { ApiError } from '@/types'
import { formatMoney } from '@/lib/format'
import {
  CheckoutAddressSection,
  type AddressMode,
} from '../components/checkout-address-section'
import { useCart } from '../hooks/use-cart'
import { usePlaceOrder } from '../hooks/use-place-order'

export const CheckoutPage = () => {
  const { user } = useAuth()
  const { items, total, count } = useCart()
  const addresses = useAddresses()
  const createAddress = useCreateAddress()
  const { success } = useToast()

  const addressList = addresses.data ?? []
  const [mode, setMode] = useState<AddressMode>({ kind: 'new' })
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

  const addressId =
    mode.kind === 'existing' ? mode.id : (createAddress.data?.id ?? null)

  const { placeOrder, submitting } = usePlaceOrder({
    userId: user?.id ?? null,
    addressId,
    onError: setServerError,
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
      setServerError(errorMessage(err, 'No se pudo guardar la dirección.'))
    }
  })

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
          <CheckoutAddressSection
            addresses={addressList}
            mode={mode}
            onSelect={(id) => setMode({ kind: 'existing', id })}
            onOpenNew={() => setMode({ kind: 'new' })}
            onCancelNew={() => {
              const first = addressList[0]
              if (first) setMode({ kind: 'existing', id: first.id })
            }}
            register={register}
            errors={errors}
            onSubmit={submitNewAddress}
            saving={createAddress.isPending}
          />

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">Resumen ({count})</h2>
            <ul className="divide-y divide-border border-y border-border text-sm">
              {items.map((item) => (
                <li
                  key={item.lineKey}
                  className="flex items-center justify-between gap-4 py-3"
                >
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

        <aside className="h-fit space-y-4 rounded-lg border border-border bg-card p-6 lg:sticky lg:top-24">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <span className="font-medium">Total a pagar</span>
            <span className="font-display text-2xl font-semibold tabular-nums">
              {formatMoney(total)}
            </span>
          </div>
          <Button
            size="lg"
            className="w-full"
            loading={submitting}
            onClick={() => void placeOrder(true)}
          >
            <CreditCard className="size-4" />
            Pagar ahora
          </Button>
          <Button
            variant="outline"
            className="w-full"
            disabled={submitting}
            onClick={() => void placeOrder(false)}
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