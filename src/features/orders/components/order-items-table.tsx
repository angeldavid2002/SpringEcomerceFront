import { Link } from 'react-router-dom'
import { TBody, TD, TH, THead, TR, Table } from '@/components/ui/table'
import { formatMoney } from '@/lib/format'
import type { OrderItem } from '../types'

interface OrderItemsTableProps {
  items: OrderItem[]
}

/** Tabla de líneas del pedido (producto, precio, cantidad, subtotal). */
export const OrderItemsTable = ({ items }: OrderItemsTableProps) => (
  <div className="overflow-hidden rounded-lg border border-border bg-card">
    <Table>
      <THead>
        <TR>
          <TH>Producto</TH>
          <TH className="text-right">Precio</TH>
          <TH className="text-center">Cant.</TH>
          <TH className="text-right">Subtotal</TH>
        </TR>
      </THead>
      <TBody>
        {items.length === 0 ? (
          <TR>
            <TD colSpan={4} className="py-8 text-center text-muted-foreground">
              Este pedido no tiene productos.
            </TD>
          </TR>
        ) : (
          items.map((item) => (
            <TR key={item.id}>
              <TD>
                <Link to={`/products/${item.productId}`} className="hover:underline">
                  {item.productName}
                </Link>
              </TD>
              <TD className="text-right tabular-nums">{formatMoney(item.unitPrice)}</TD>
              <TD className="text-center tabular-nums">{item.quantity}</TD>
              <TD className="text-right tabular-nums">{formatMoney(item.subtotal)}</TD>
            </TR>
          ))
        )}
      </TBody>
    </Table>
  </div>
)