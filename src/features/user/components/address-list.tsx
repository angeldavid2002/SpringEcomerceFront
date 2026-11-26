import { Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Address } from '../types'

interface AddressListProps {
  addresses: Address[]
  onEdit: (address: Address) => void
  onDelete: (address: Address) => void
}

/** Listado de direcciones con acciones de edición y borrado. */
export const AddressList = ({ addresses, onEdit, onDelete }: AddressListProps) => (
  <ul className="grid gap-3 sm:grid-cols-2">
    {addresses.map((address) => (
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
            onClick={() => onEdit(address)}
          >
            <Pencil className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
            aria-label="Eliminar dirección"
            onClick={() => onDelete(address)}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </li>
    ))}
  </ul>
)