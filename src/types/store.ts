export type Money = {
  amount: number
  currencyCode: string
}

export type Product = {
  id: string
  handle: string
  title: string
  description: string
  /** Nombre de la categoría del backend (Audio, Hogar, Deportes...) */
  productType: string
  tags: string[]
  availableForSale: boolean
  image: { url: string; altText: string | null }
  price: Money
  compareAtPrice: Money | null
  createdAt: string
}

export type Category = {
  id: number
  name: string
  description: string | null
  productCount: number
}

export type CartLine = {
  id: string
  product: Product
  quantity: number
}

export type OrderLine = {
  productId: number
  name: string | null
  quantity: number
  unitPrice: number
  lineTotal: number
}

export type OrderConfirmation = {
  id: number
  status: string
  paymentStatus: string
  paymentMethod: string | null
  subtotal: number
  shippingCost: number
  total: number
  createdAt: string
  items: OrderLine[]
}
