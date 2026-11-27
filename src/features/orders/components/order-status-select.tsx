import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ORDER_STATUSES, type OrderStatus } from '@/types'

interface OrderStatusSelectProps {
  value: OrderStatus | ''
  onChange: (status: OrderStatus) => void
  id?: string
}

/** Selector de estado para la transición manual que hace un administrador. */
export const OrderStatusSelect = ({ value, onChange, id }: OrderStatusSelectProps) => (
  <Select
    value={value === '' ? undefined : String(value)}
    onValueChange={(next) => onChange(next as OrderStatus)}
  >
    <SelectTrigger id={id}>
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      {ORDER_STATUSES.map((status) => (
        <SelectItem key={status} value={status}>
          {status}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
)