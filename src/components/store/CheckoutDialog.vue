<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { CheckCircle2, LoaderCircle, Lock, MessageCircle } from '@lucide/vue'
import StoreDialog from '@/components/ui/StoreDialog.vue'
import { ApiError } from '@/lib/api'
import { formatMoney } from '@/lib/format'
import { createOrder } from '@/services/orders'
import { useCartStore } from '@/stores/cart'
import type { OrderConfirmation } from '@/types/store'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

const PAYMENT_METHODS = [
  { value: 'efectivo', label: 'Efectivo' },
  { value: 'transferencia', label: 'Transferencia bancaria' },
  { value: 'contraentrega', label: 'Pago contra entrega' },
]

const cart = useCartStore()

const form = reactive({
  customer_name: '',
  customer_email: '',
  customer_phone: '',
  customer_address: '',
  payment_method: 'efectivo',
})

const submitting = ref(false)
const errorMessage = ref<string | null>(null)
const fieldErrors = ref<Record<string, string[]>>({})
const order = ref<OrderConfirmation | null>(null)

const currency = computed(() => cart.currency)

watch(
  () => props.open,
  (open) => {
    if (!open) return

    order.value = null
    errorMessage.value = null
    fieldErrors.value = {}
  },
)

function fieldError(field: keyof typeof form): string | undefined {
  return fieldErrors.value[field]?.[0]
}

function close() {
  emit('update:open', false)
}

async function submit() {
  if (submitting.value) return

  submitting.value = true
  errorMessage.value = null
  fieldErrors.value = {}

  try {
    order.value = await createOrder({
      customer: {
        name: form.customer_name,
        email: form.customer_email,
        phone: form.customer_phone,
        address: form.customer_address,
      },
      paymentMethod: form.payment_method,
      items: cart.lines.map((line) => ({
        productId: Number(line.product.id),
        quantity: line.quantity,
      })),
    })

    cart.clear()
  } catch (error) {
    if (error instanceof ApiError) {
      fieldErrors.value = error.errors

      if (Object.keys(error.errors).length === 0) {
        errorMessage.value = error.message
      }
    } else {
      errorMessage.value = 'No se pudo enviar el pedido. Inténtalo de nuevo.'
    }
  } finally {
    submitting.value = false
  }
}

function orderViaWhatsApp() {
  cart.checkout()
}
</script>

<template>
  <StoreDialog
    :open="open"
    label="Finalizar compra"
    panel-class="w-full max-w-lg gap-5 p-6 sm:max-w-lg"
    @update:open="emit('update:open', $event)"
  >
    <template v-if="order">
      <div class="flex flex-col items-center gap-2 text-center">
        <span class="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <CheckCircle2 class="size-7" aria-hidden="true" />
        </span>
        <h2 class="font-display text-2xl font-bold">Pedido #{{ order.id }} recibido</h2>
        <p class="text-sm leading-relaxed text-muted-foreground">
          Guardamos tu pedido en el sistema. Te contactaremos al teléfono registrado para coordinar
          el pago y la entrega.
        </p>
      </div>

      <dl class="flex flex-col gap-2 rounded-xl border bg-muted/40 p-4 text-sm">
        <div class="flex items-center justify-between">
          <dt class="text-muted-foreground">Subtotal</dt>
          <dd class="tabular-nums">{{ formatMoney(order.subtotal, currency) }}</dd>
        </div>
        <div class="flex items-center justify-between">
          <dt class="text-muted-foreground">Envío</dt>
          <dd class="tabular-nums">
            {{ order.shippingCost === 0 ? 'Gratis' : formatMoney(order.shippingCost, currency) }}
          </dd>
        </div>
        <div class="flex items-center justify-between border-t pt-2 font-semibold">
          <dt>Total</dt>
          <dd class="tabular-nums">{{ formatMoney(order.total, currency) }}</dd>
        </div>
      </dl>

      <button
        type="button"
        class="h-12 rounded-full bg-primary font-semibold text-primary-foreground transition-transform hover:scale-[1.02] active:scale-95"
        @click="close"
      >
        Seguir comprando
      </button>
    </template>

    <template v-else>
      <div class="flex flex-col gap-1">
        <h2 class="font-display text-2xl font-bold">Finalizar compra</h2>
        <p class="text-sm text-muted-foreground">
          Completa tus datos y registramos el pedido en la tienda.
        </p>
      </div>

      <form class="flex flex-col gap-4" novalidate @submit.prevent="submit">
        <div class="flex flex-col gap-1.5">
          <label for="checkout-name" class="text-sm font-medium">Nombre completo</label>
          <input
            id="checkout-name"
            v-model="form.customer_name"
            type="text"
            name="name"
            autocomplete="name"
            required
            :aria-invalid="Boolean(fieldError('customer_name'))"
            class="h-11 rounded-xl border bg-card px-4 text-sm outline-none focus:border-primary"
          />
          <p v-if="fieldError('customer_name')" class="text-xs text-destructive">
            {{ fieldError('customer_name') }}
          </p>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div class="flex flex-col gap-1.5">
            <label for="checkout-email" class="text-sm font-medium">Correo electrónico</label>
            <input
              id="checkout-email"
              v-model="form.customer_email"
              type="email"
              name="email"
              autocomplete="email"
              required
              :aria-invalid="Boolean(fieldError('customer_email'))"
              class="h-11 rounded-xl border bg-card px-4 text-sm outline-none focus:border-primary"
            />
            <p v-if="fieldError('customer_email')" class="text-xs text-destructive">
              {{ fieldError('customer_email') }}
            </p>
          </div>

          <div class="flex flex-col gap-1.5">
            <label for="checkout-phone" class="text-sm font-medium">Teléfono</label>
            <input
              id="checkout-phone"
              v-model="form.customer_phone"
              type="tel"
              name="phone"
              autocomplete="tel"
              required
              :aria-invalid="Boolean(fieldError('customer_phone'))"
              class="h-11 rounded-xl border bg-card px-4 text-sm outline-none focus:border-primary"
            />
            <p v-if="fieldError('customer_phone')" class="text-xs text-destructive">
              {{ fieldError('customer_phone') }}
            </p>
          </div>
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="checkout-address" class="text-sm font-medium">Dirección de entrega</label>
          <input
            id="checkout-address"
            v-model="form.customer_address"
            type="text"
            name="address"
            autocomplete="street-address"
            required
            :aria-invalid="Boolean(fieldError('customer_address'))"
            class="h-11 rounded-xl border bg-card px-4 text-sm outline-none focus:border-primary"
          />
          <p v-if="fieldError('customer_address')" class="text-xs text-destructive">
            {{ fieldError('customer_address') }}
          </p>
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="checkout-payment" class="text-sm font-medium">Método de pago</label>
          <select
            id="checkout-payment"
            v-model="form.payment_method"
            name="payment_method"
            class="h-11 rounded-xl border bg-card px-4 text-sm outline-none focus:border-primary"
          >
            <option v-for="method in PAYMENT_METHODS" :key="method.value" :value="method.value">
              {{ method.label }}
            </option>
          </select>
          <p v-if="fieldError('payment_method')" class="text-xs text-destructive">
            {{ fieldError('payment_method') }}
          </p>
        </div>

        <dl class="flex flex-col gap-2 rounded-xl border bg-muted/40 p-4 text-sm">
          <div class="flex items-center justify-between">
            <dt class="text-muted-foreground">Subtotal</dt>
            <dd class="tabular-nums">{{ formatMoney(cart.subtotal, currency) }}</dd>
          </div>
          <div class="flex items-center justify-between">
            <dt class="text-muted-foreground">Envío</dt>
            <dd class="tabular-nums">
              {{ cart.shippingCost === 0 ? 'Gratis' : formatMoney(cart.shippingCost, currency) }}
            </dd>
          </div>
          <div class="flex items-center justify-between border-t pt-2 font-semibold">
            <dt>Total</dt>
            <dd class="tabular-nums">{{ formatMoney(cart.total, currency) }}</dd>
          </div>
        </dl>

        <p v-if="errorMessage" role="alert" class="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          {{ errorMessage }}
        </p>

        <button
          type="submit"
          :disabled="submitting || cart.lines.length === 0"
          class="flex h-12 items-center justify-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground transition-transform hover:scale-[1.02] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LoaderCircle v-if="submitting" class="size-4 animate-spin" aria-hidden="true" />
          <Lock v-else class="size-4" aria-hidden="true" />
          {{ submitting ? 'Enviando pedido…' : 'Confirmar pedido' }}
        </button>

        <button
          type="button"
          class="flex items-center justify-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          @click="orderViaWhatsApp"
        >
          <MessageCircle class="size-4" aria-hidden="true" />
          Prefiero pedir por WhatsApp
        </button>
      </form>
    </template>
  </StoreDialog>
</template>
