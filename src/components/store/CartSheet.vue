<script setup lang="ts">
import { computed, ref } from 'vue'
import { Lock, Minus, Plus, ShoppingCart, Trash2 } from '@lucide/vue'
import CheckoutDialog from '@/components/store/CheckoutDialog.vue'
import StoreSheet from '@/components/ui/StoreSheet.vue'
import { formatMoney } from '@/lib/format'
import { MAX_QTY, useCartStore } from '@/stores/cart'
import { useUiStore } from '@/stores/ui'

const cart = useCartStore()
const ui = useUiStore()

const lines = computed(() => cart.lines)
const progress = computed(() => cart.freeShippingProgress)
const checkoutOpen = ref(false)

function openCheckout() {
  if (cart.lines.length === 0) return
  ui.closeCart()
  checkoutOpen.value = true
}

function goToStore() {
  ui.closeCart()
  document.getElementById('tienda')?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <StoreSheet
    :open="ui.cartOpen"
    side="right"
    label="Carrito de compras"
    panel-class="w-full gap-0 sm:max-w-md"
    @update:open="ui.cartOpen = $event"
  >
    <div class="flex flex-col gap-0.5 border-b p-4">
      <h2 class="flex items-center gap-2 font-display text-xl">
        Tu carrito
        <span class="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold tabular-nums">
          {{ cart.totalQuantity }}
        </span>
      </h2>
    </div>

    <div
      v-if="lines.length === 0"
      class="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center"
    >
      <span class="flex size-16 items-center justify-center rounded-full bg-muted">
        <ShoppingCart class="size-7 text-muted-foreground" aria-hidden="true" />
      </span>
      <p class="font-display text-lg font-semibold">Tu carrito está vacío</p>
      <p class="text-sm leading-relaxed text-muted-foreground">
        Explora la tienda y agrega tus favoritos.
      </p>
      <button
        type="button"
        class="h-11 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground"
        @click="goToStore"
      >
        Ir a la tienda
      </button>
    </div>

    <template v-else>
      <div class="flex flex-col gap-2 border-b p-4">
        <p class="text-sm">
          <template v-if="cart.remainingForFreeShipping > 0">
            Te faltan
            <strong>{{ formatMoney(cart.remainingForFreeShipping, cart.currency) }}</strong>
            para el envío gratis
          </template>
          <strong v-else>Tu pedido tiene envío gratis</strong>
        </p>
        <div
          class="h-1.5 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          :aria-valuenow="Math.round(progress)"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label="Progreso hacia envío gratis"
        >
          <div
            class="h-full rounded-full bg-primary transition-[width] duration-500"
            :style="{ width: `${progress}%` }"
          />
        </div>
      </div>

      <ul class="flex flex-1 flex-col overflow-y-auto">
        <li v-for="line in lines" :key="line.id" class="flex gap-4 border-b p-4">
          <div class="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted">
            <img
              :src="line.product.image.url"
              :alt="line.product.image.altText ?? line.product.title"
              class="absolute inset-0 h-full w-full object-cover"
            />
          </div>
          <div class="flex flex-1 flex-col gap-2">
            <div class="flex items-start justify-between gap-2">
              <div class="flex flex-col">
                <span class="font-medium leading-snug">{{ line.product.title }}</span>
                <span class="text-sm text-muted-foreground tabular-nums">
                  {{ formatMoney(line.product.price.amount, line.product.price.currencyCode) }}
                </span>
              </div>
              <button
                type="button"
                class="flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-destructive"
                :aria-label="`Eliminar ${line.product.title}`"
                @click="cart.removeItem(line.id)"
              >
                <Trash2 class="size-4" />
              </button>
            </div>
            <div class="mt-auto flex items-center justify-between">
              <div class="flex h-9 items-center rounded-full border">
                <button
                  type="button"
                  class="flex size-9 items-center justify-center rounded-full hover:bg-muted"
                  aria-label="Disminuir cantidad"
                  @click="cart.updateItem(line.id, line.quantity - 1)"
                >
                  <Minus class="size-3.5" />
                </button>
                <span class="flex w-7 justify-center text-sm font-semibold tabular-nums">{{
                  line.quantity
                }}</span>
                <button
                  type="button"
                  :disabled="line.quantity >= MAX_QTY"
                  class="flex size-9 items-center justify-center rounded-full hover:bg-muted disabled:opacity-50"
                  aria-label="Aumentar cantidad"
                  @click="cart.updateItem(line.id, line.quantity + 1)"
                >
                  <Plus class="size-3.5" />
                </button>
              </div>
              <span class="font-semibold tabular-nums">
                {{
                  formatMoney(
                    line.product.price.amount * line.quantity,
                    line.product.price.currencyCode,
                  )
                }}
              </span>
            </div>
          </div>
        </li>
      </ul>

      <div class="mt-auto flex flex-col gap-3 border-t p-4">
        <div class="flex items-center justify-between text-sm">
          <span class="text-muted-foreground">Subtotal</span>
          <span class="tabular-nums">{{ formatMoney(cart.subtotal, cart.currency) }}</span>
        </div>
        <div class="flex items-center justify-between text-sm">
          <span class="text-muted-foreground">Envío</span>
          <span class="tabular-nums">
            {{ cart.shippingCost === 0 ? 'Gratis' : formatMoney(cart.shippingCost, cart.currency) }}
          </span>
        </div>
        <div class="flex items-center justify-between border-t pt-3">
          <span class="font-medium">Total</span>
          <span class="font-display text-xl font-bold tabular-nums">
            {{ formatMoney(cart.total, cart.currency) }}
          </span>
        </div>
        <button
          type="button"
          class="flex h-12 items-center justify-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground transition-transform hover:scale-[1.02] active:scale-95"
          @click="openCheckout"
        >
          <Lock class="size-4" aria-hidden="true" />
          Finalizar compra
        </button>
      </div>
    </template>
  </StoreSheet>

  <CheckoutDialog v-model:open="checkoutOpen" />
</template>
