<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { Check, Eye, Heart, Plus, ShoppingCart } from '@lucide/vue'
import type { Product } from '@/types/store'
import { formatMoney } from '@/lib/format'
import { discountPercent } from '@/lib/product'
import { useCartStore } from '@/stores/cart'
import { useUiStore } from '@/stores/ui'
import { cn } from '@/lib/utils'

const props = defineProps<{
  product: Product
  favorite: boolean
}>()

const emit = defineEmits<{
  quickView: [product: Product]
  toggleFavorite: [id: string]
}>()

const cart = useCartStore()
const ui = useUiStore()

const added = ref(false)
let resetTimer: ReturnType<typeof setTimeout> | undefined

const discount = computed(() => discountPercent(props.product))
const isNew = computed(() => props.product.tags.includes('nuevo'))

function onAdd() {
  if (!props.product.availableForSale) return
  cart.addItem(props.product)
  added.value = true
  if (resetTimer) clearTimeout(resetTimer)
  resetTimer = setTimeout(() => {
    added.value = false
  }, 1600)
  ui.openCart()
}

function onBuy() {
  if (!props.product.availableForSale) return
  cart.addItem(props.product)
  ui.openCart()
}

onBeforeUnmount(() => {
  if (resetTimer) clearTimeout(resetTimer)
})
</script>

<template>
  <article
    class="product-card group relative flex flex-col overflow-hidden rounded-2xl border border-transparent transition-all duration-300 hover:-translate-y-1"
  >
    <div class="product-card__surface flex min-w-0 flex-1 flex-col overflow-hidden rounded-[calc(var(--radius-2xl)-1px)] bg-card transition-transform duration-200 group-hover:scale-[0.98]">
      <div class="relative aspect-square overflow-hidden bg-muted">
        <img
          :src="product.image.url"
          :alt="product.image.altText ?? product.title"
          loading="lazy"
          class="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        />

        <div class="absolute top-3 left-3 flex flex-col gap-1.5">
          <span
            v-if="discount > 0"
            class="rounded-full bg-signal px-2.5 py-1 text-xs font-bold text-signal-foreground"
          >
            -{{ discount }}%
          </span>
          <span
            v-if="isNew"
            class="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground"
          >
            Nuevo
          </span>
        </div>

        <button
          type="button"
          :aria-pressed="favorite"
          :aria-label="
            favorite ? `Quitar ${product.title} de favoritos` : `Agregar ${product.title} a favoritos`
          "
          class="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full bg-card/90 text-foreground shadow-sm backdrop-blur transition-transform hover:scale-110 active:scale-90"
          @click="emit('toggleFavorite', product.id)"
        >
          <Heart
            :class="cn('size-4 transition-colors', favorite && 'fill-destructive text-destructive')"
          />
        </button>

        <div
          class="absolute inset-x-3 bottom-3 flex translate-y-0 gap-2 opacity-100 transition-all duration-300 lg:translate-y-4 lg:opacity-0 lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100 lg:group-hover:translate-y-0 lg:group-hover:opacity-100"
        >
          <button
            type="button"
            class="flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-card/95 text-sm font-medium text-foreground shadow-sm backdrop-blur transition-colors hover:bg-card"
            @click="emit('quickView', product)"
          >
            <Eye class="size-4" aria-hidden="true" />
            Vista rápida
          </button>
        </div>
      </div>

      <div class="flex flex-1 flex-col gap-3 bg-card p-4">
        <div class="flex flex-col gap-1">
          <span class="text-xs font-medium tracking-wider text-muted-foreground uppercase">{{
            product.productType
          }}</span>
          <h3 class="font-display text-base leading-snug font-semibold text-pretty">
            {{ product.title }}
          </h3>
        </div>
        <div class="mt-auto flex flex-col gap-3">
          <div class="flex items-end justify-between gap-2">
            <div class="flex flex-col">
              <span v-if="product.compareAtPrice" class="text-xs text-muted-foreground line-through">
                {{ formatMoney(product.compareAtPrice.amount, product.compareAtPrice.currencyCode) }}
              </span>
              <span class="text-lg font-bold tabular-nums">
                {{ formatMoney(product.price.amount, product.price.currencyCode) }}
              </span>
            </div>
            <button
              type="button"
              :disabled="!product.availableForSale"
              :aria-label="`Agregar ${product.title} al carrito`"
              :class="
                cn(
                  'flex size-11 items-center justify-center rounded-full transition-all duration-300 active:scale-90 disabled:opacity-60',
                  added
                    ? 'bg-whatsapp text-primary-foreground'
                    : 'bg-primary text-primary-foreground hover:scale-110',
                )
              "
              @click="onAdd"
            >
              <Check v-if="added" class="size-5" />
              <Plus v-else class="size-5 transition-transform group-hover:rotate-90" />
            </button>
          </div>
          <button
            type="button"
            :disabled="!product.availableForSale"
            class="buy-button relative flex h-11 w-full items-center justify-center overflow-hidden rounded-xl bg-secondary px-4 text-sm font-semibold text-secondary-foreground transition-all duration-300 hover:bg-primary hover:text-primary-foreground active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            @click="onBuy"
          >
            <span class="buy-button__text">Comprar ahora</span>
            <span class="buy-button__icon" aria-hidden="true">
              <ShoppingCart class="size-5" />
            </span>
          </button>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.product-card {
  background-image: linear-gradient(
    163deg,
    color-mix(in oklch, var(--primary) 88%, white) 0%,
    color-mix(in oklch, var(--accent) 78%, var(--primary)) 100%
  );
}

.product-card:hover {
  box-shadow: 0 0 30px 1px color-mix(in oklch, var(--primary) 30%, transparent);
}

.buy-button__text,
.buy-button__icon {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    transform 300ms ease,
    opacity 300ms ease;
}

.buy-button__icon {
  transform: translateY(100%);
  opacity: 0;
}

.buy-button:hover .buy-button__text,
.buy-button:focus-visible .buy-button__text {
  transform: translateY(-100%);
  opacity: 0;
}

.buy-button:hover .buy-button__icon,
.buy-button:focus-visible .buy-button__icon {
  transform: translateY(0);
  opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
  .buy-button__text,
  .buy-button__icon {
    transition: none;
  }
}
</style>
