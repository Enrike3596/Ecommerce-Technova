import { apiRequest, resolveImageUrl } from '@/lib/api'
import type { ApiCategory, ApiProduct, PaginatedResponse } from '@/types/api'
import type { Category, Product } from '@/types/store'

/** Imagen local que se muestra cuando el producto no tiene foto en el backend. */
export const PLACEHOLDER_IMAGE = '/FAVICON.png'

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export function toProduct(product: ApiProduct): Product {
  return {
    id: String(product.id),
    handle: slugify(product.name),
    title: product.name,
    description: product.description ?? '',
    productType: product.category?.name ?? 'General',
    tags: [],
    availableForSale: product.available_for_sale,
    image: {
      url: resolveImageUrl(product.image) ?? PLACEHOLDER_IMAGE,
      altText: product.name,
    },
    price: {
      amount: Number(product.price),
      currencyCode: product.currency,
    },
    compareAtPrice: null,
    createdAt: product.created_at ?? new Date().toISOString(),
  }
}

export function toCategory(category: ApiCategory): Category {
  return {
    id: category.id,
    name: category.name,
    description: category.description,
    productCount: category.products_count,
  }
}

export async function fetchProducts(): Promise<Product[]> {
  const response = await apiRequest<PaginatedResponse<ApiProduct>>('/store/products?per_page=50')

  return response.data.map(toProduct)
}

export async function fetchCategories(): Promise<Category[]> {
  const response = await apiRequest<{ data: ApiCategory[] }>('/store/categories')

  return response.data.map(toCategory)
}
