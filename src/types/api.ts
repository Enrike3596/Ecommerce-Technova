/** Respuestas crudas de la API de tienda de UltraTienda (`/api/store/*`). */

export type ApiCategory = {
  id: number
  name: string
  description: string | null
  products_count: number
}

export type ApiProduct = {
  id: number
  name: string
  description: string | null
  price: number
  currency: string
  image: string | null
  available_for_sale: boolean
  category: { id: number; name: string } | null
  created_at: string | null
}

export type ApiOrderItem = {
  product_id: number
  name: string | null
  quantity: number
  unit_price: number
  line_total: number
}

export type ApiOrder = {
  id: number
  customer_name: string
  customer_email: string | null
  customer_phone: string
  customer_address: string
  status: string
  payment_method: string | null
  payment_status: string
  subtotal: number
  shipping_cost: number
  total: number
  created_at: string | null
  items: ApiOrderItem[]
}

export type PaginatedResponse<T> = {
  data: T[]
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
}
