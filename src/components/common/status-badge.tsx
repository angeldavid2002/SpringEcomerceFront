import type { OrderStatus, Role } from '@/types'
import { ORDER_STATUS_LABEL } from '@/types'
import { Badge, type badgeVariants } from '@/components/ui/badge'
import type { VariantProps } from 'class-variance-authority'

type BadgeVariant = VariantProps<typeof badgeVariants>['variant']

const STATUS_VARIANT: Record<OrderStatus, BadgeVariant> = {
  PENDING: 'secondary',
  PAID: 'success',
  SHIPPED: 'default',
  DELIVERED: 'success',
  CANCELLED: 'destructive',
}

export const StatusBadge = ({ status }: { status: OrderStatus }) => (
  <Badge variant={STATUS_VARIANT[status]}>{ORDER_STATUS_LABEL[status]}</Badge>
)

const ROLE_VARIANT: Record<Role, BadgeVariant> = {
  ADMIN: 'accent',
  CUSTOMER: 'secondary',
}

export const RoleBadge = ({ role, label }: { role: Role; label?: string }) => (
  <Badge variant={ROLE_VARIANT[role]}>{label ?? role}</Badge>
)

export const ActiveBadge = ({ active }: { active: boolean }) => (
  <Badge variant={active ? 'success' : 'outline'}>{active ? 'Activo' : 'Inactivo'}</Badge>
)

export const StockBadge = ({
  stock,
  available,
}: {
  stock: number | null
  available: boolean
}) => {
  if (stock === null) return <Badge variant="outline">—</Badge>
  if (stock === 0)
    return <Badge variant="destructive">Sin stock</Badge>
  if (stock <= 5)
    return <Badge variant="accent">{stock} uds.</Badge>
  return <Badge variant="success">{available ? `${stock} uds.` : 'No disponible'}</Badge>
}