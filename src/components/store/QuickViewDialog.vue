<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Minus, Plus, ShieldCheck, Truck } from '@lucide/vue'
import StoreDialog from '@/components/ui/StoreDialog.vue'
import type { Product } from '@/types/store'
import { formatMoney } from '@/lib/format'
import { discountPercent } from '@/lib/product'
import { useCartStore } from '@/stores/cart'
import { useUiStore } from '@/stores/ui'

const props = defineProps<{
  product: Product | null
}>()

const emit = defineEmits<{
  close: []
}>()

const cart = useCartStore()
const ui = useUiStore()
const qty = ref(1)

const discount = computed(() => (props.product ? discountPercent(props.product) : 0))

watch(
  () => props.product,
  (product) => {
    if (product) qty.value = 1
  },
)

function setOpen(open: boolean) {
  if (!open) emit('close')
}

function onAdd() {
  if (!props.product || !props.product.availableForSale) return
  cart.addItem(props.product, qty.value)
  emit('close')
  ui.openCart()
}
</script>

<template>
  <StoreDialog
    :open="Boolean(product)"
    :label="product?.title ?? 'Vista rápida'"
    panel-class="max-h-[90vh] gap-0 overflow-y-auto p-0 sm:max-w-3xl"
    @update:open="setOpen"
  >
    <div v-if="product" class="grid md:grid-cols-2">
      <div class="relative aspect-square bg-muted md:aspect-auto">
        <img
          :src="product.image.url"
          :alt="product.image.altText ?? product.title"
          class="absolute inset-0 h-full w-full object-cover"
        />
        <span
          v-if="discount > 0"
          class="absolute top-4 left-4 rounded-full bg-signal px-3 py-1 text-xs font-bold text-signal-foreground"
        >
          Ahorra {{ discount }}%
        </span>
      </div>
      <div class="flex flex-col gap-5 p-6 md:p-8">
        <div class="flex flex-col gap-2">
          <span class="text-xs font-medium tracking-wider text-primary uppercase">{{
            product.productType
          }}</span>
          <h2 class="font-display pr-8 text-3xl font-bold tracking-tight">{{ product.title }}</h2>
          <div class="flex items-baseline gap-3">
            <span class="text-2xl font-bold tabular-nums">
              {{ formatMoney(product.price.amount, product.price.currencyCode) }}
            </span>
            <span v-if="product.compareAtPrice" class="text-muted-foreground line-through">
              {{ formatMoney(product.compareAtPrice.amount, product.compareAtPrice.currencyCode) }}
            </span>
          </div>
        </div>
        <p class="text-base leading-relaxed text-muted-foreground">
          {{ product.description }}
        </p>

        <div class="flex items-center gap-3">
          <div class="flex h-12 items-center rounded-full border">
            <button
              type="button"
              class="flex size-12 items-center justify-center rounded-full hover:bg-muted"
              aria-label="Disminuir cantidad"
              @click="qty = Math.max(1, qty - 1)"
            >
              <Minus class="size-4" />
            </button>
            <span class="w-8 text-center font-semibold tabular-nums" aria-live="polite">{{
              qty
            }}</span>
            <button
              type="button"
              class="flex size-12 items-center justify-center rounded-full hover:bg-muted"
              aria-label="Aumentar cantidad"
              @click="qty = Math.min(20, qty + 1)"
            >
              <Plus class="size-4" />
            </button>
          </div>
          <button
            type="button"
            :disabled="!product.availableForSale"
            class="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-6 font-semibold text-primary-foreground transition-transform hover:scale-[1.02] active:scale-95 disabled:opacity-60"
            @click="onAdd"
          >
            {{ product.availableForSale ? 'Agregar al carrito' : 'Agotado' }}
          </button>
        </div>

        <ul class="mt-auto flex flex-col gap-3 border-t pt-5 text-sm text-muted-foreground">
          <li class="flex items-center gap-3">
            <Truck class="size-4 text-primary" aria-hidden="true" />
            Envío en 24-72 horas a todo el país
          </li>
          <li class="flex items-center gap-3">
            <ShieldCheck class="size-4 text-primary" aria-hidden="true" />
            Garantía oficial de 12 meses
          </li>
        </ul>
      </div>
    </div>
  </StoreDialog>
</template>
