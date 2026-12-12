import { apiRequest } from '@/lib/api'
import type { ApiOrder } from '@/types/api'
import type { OrderConfirmation } from '@/types/store'

export type CreateOrderInput = {
  customer: {
    name: string
    email: string
    phone: string
    address: string
  }
  paymentMethod: string
  items: { productId: number; quantity: number }[]
}

function toOrderConfirmation(order: ApiOrder): OrderConfirmation {
  return {
    id: order.id,
    status: order.status,
    paymentStatus: order.payment_status,
    paymentMethod: order.payment_method,
    subtotal: Number(order.subtotal),
    shippingCost: Number(order.shipping_cost),
    total: Number(order.total),
    createdAt: order.created_at ?? new Date().toISOString(),
    items: order.items.map((item) => ({
      productId: item.product_id,
      name: item.name,
      quantity: item.quantity,
      unitPrice: Number(item.unit_price),
      lineTotal: Number(item.line_total),
    })),
  }
}

/** Crea el pedido en el backend. El servidor recalcula precios, envío y total. */
export async function createOrder(input: CreateOrderInput): Promise<OrderConfirmation> {
  const response = await apiRequest<{ data: ApiOrder }>('/store/orders', {
    method: 'POST',
    body: {
      customer_name: input.customer.name,
      customer_email: input.customer.email,
      customer_phone: input.customer.phone,
      customer_address: input.customer.address,
      payment_method: input.paymentMethod,
      items: input.items.map((item) => ({
        product_id: item.productId,
        quantity: item.quantity,
      })),
    },
  })

  return toOrderConfirmation(response.data)
}
