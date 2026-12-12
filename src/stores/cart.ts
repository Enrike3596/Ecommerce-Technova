import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import type { CartLine, Product } from '@/types/store'
import { formatMoney, openWhatsApp, STORE_INFO } from '@/lib/format'

const STORAGE_KEY = 'TECHNOVA-cart-v2'
export const MAX_QTY = 20
export const FREE_SHIPPING = 1000000
export const SHIPPING_COST = 15000

export const useCartStore = defineStore('cart', () => {
  const lines = ref<CartLine[]>([])

  const totalQuantity = computed(() =>
    lines.value.reduce((total, line) => total + line.quantity, 0),
  )

  const subtotal = computed(() =>
    lines.value.reduce((total, line) => total + line.product.price.amount * line.quantity, 0),
  )

  const currency = computed(() => lines.value[0]?.product.price.currencyCode ?? 'COP')

  const remainingForFreeShipping = computed(() => Math.max(0, FREE_SHIPPING - subtotal.value))

  const shippingCost = computed(() => {
    if (subtotal.value === 0 || subtotal.value >= FREE_SHIPPING) return 0
    return SHIPPING_COST
  })

  const total = computed(() => subtotal.value + shippingCost.value)

  const freeShippingProgress = computed(() => Math.min(100, (subtotal.value / FREE_SHIPPING) * 100))

  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines.value))
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw) as CartLine[]
      if (!Array.isArray(parsed)) return
      lines.value = parsed.filter(
        (line) =>
          line?.id && line.product?.price && Number.isInteger(line.quantity) && line.quantity > 0,
      )
    } catch {
      lines.value = []
    }
  }

  function addItem(product: Product, quantity = 1) {
    const existing = lines.value.find((line) => line.id === product.id)
    if (existing) {
      existing.quantity = Math.min(MAX_QTY, existing.quantity + quantity)
      return
    }
    lines.value.push({
      id: product.id,
      product,
      quantity: Math.min(MAX_QTY, Math.max(1, quantity)),
    })
  }

  function updateItem(lineId: string, quantity: number) {
    const line = lines.value.find((item) => item.id === lineId)
    if (!line) return
    if (quantity <= 0) {
      removeItem(lineId)
      return
    }
    line.quantity = Math.min(MAX_QTY, quantity)
  }

  function removeItem(lineId: string) {
    lines.value = lines.value.filter((line) => line.id !== lineId)
  }

  function clear() {
    lines.value = []
  }

  function checkout() {
    if (lines.value.length === 0) return
    const detail = lines.value
      .map(
        (line) =>
          `${line.quantity} × ${line.product.title} — ${formatMoney(
            line.product.price.amount * line.quantity,
            line.product.price.currencyCode,
          )}`,
      )
      .join('\n')
    openWhatsApp(
      `Hola ${STORE_INFO.name}, quiero confirmar este pedido:\n\n${detail}\n\nSubtotal: ${formatMoney(
        subtotal.value,
        currency.value,
      )}`,
    )
  }

  watch(lines, persist, { deep: true })

  return {
    lines,
    totalQuantity,
    subtotal,
    shippingCost,
    total,
    currency,
    remainingForFreeShipping,
    freeShippingProgress,
    load,
    addItem,
    updateItem,
    removeItem,
    clear,
    checkout,
  }
})
