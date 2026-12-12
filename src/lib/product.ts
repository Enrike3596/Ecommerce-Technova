import type { Product } from '@/types/store'

export function discountPercent(product: Product) {
  if (!product.compareAtPrice) return 0
  const compare = product.compareAtPrice.amount
  if (compare <= 0) return 0
  return Math.round(((compare - product.price.amount) / compare) * 100)
}
