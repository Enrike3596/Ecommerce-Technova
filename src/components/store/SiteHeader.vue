<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Menu, Package, Search, Truck } from '@lucide/vue'
import ThemeToggle from '@/components/ThemeToggle.vue'
import StoreSheet from '@/components/ui/StoreSheet.vue'
import { formatMoney } from '@/lib/format'
import { FREE_SHIPPING, useCartStore } from '@/stores/cart'
import { useUiStore } from '@/stores/ui'
import { cn } from '@/lib/utils'

const shippingThreshold = formatMoney(FREE_SHIPPING, 'COP')

const NAV = [
  { href: '#inicio', label: 'Inicio' },
  { href: '#categorias', label: 'Categorías' },
  { href: '#tienda', label: 'Tienda' },
  { href: '#nosotros', label: 'Nosotros' },
  { href: '#contacto', label: 'Contacto' },
]

const cart = useCartStore()
const ui = useUiStore()

const scrolled = ref(false)
const menuOpen = ref(false)

function onScroll() {
  scrolled.value = window.scrollY > 24
}

function onSearchSubmit() {
  document.getElementById('tienda')?.scrollIntoView({ behavior: 'smooth' })
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
})
</script>

<template>
  <header class="sticky top-0 z-40">
    <div class="bg-secondary text-secondary-foreground">
      <p
        class="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 text-xs font-medium tracking-wide"
      >
        <Truck class="size-4" aria-hidden="true" />
        Envío gratis en compras superiores a {{ shippingThreshold }} · Garantía de 12 meses
      </p>
    </div>

    <div
      :class="
        cn(
          'border-b transition-colors duration-300',
          scrolled
            ? 'border-border bg-background/85 backdrop-blur-xl'
            : 'border-transparent bg-background',
        )
      "
    >
      <div class="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 lg:h-20 lg:px-8">
        <StoreSheet
          v-model:open="menuOpen"
          side="left"
          label="Menú de navegación"
          panel-class="w-80"
        >
          <div class="flex flex-col gap-0.5 p-4">
            <a href="#inicio" class="flex w-fit items-center" aria-label="TECHNOVA, ir al inicio">
              <img
                src="/HEADER.svg?v=20261118d"
                alt="TECHNOVA"
                class="h-14 w-auto object-contain"
              />
            </a>
          </div>
          <nav aria-label="Menú móvil" class="flex flex-col px-4">
            <a
              v-for="item in NAV"
              :key="item.href"
              :href="item.href"
              class="border-b py-4 font-display text-lg font-medium transition-colors hover:text-primary"
              @click="menuOpen = false"
            >
              {{ item.label }}
            </a>
          </nav>
        </StoreSheet>

        <button
          type="button"
          class="flex size-10 items-center justify-center rounded-full hover:bg-muted lg:hidden"
          aria-label="Abrir menú"
          @click="menuOpen = true"
        >
          <Menu class="size-5" />
        </button>

        <a href="#inicio" class="flex items-center" aria-label="TECHNOVA, ir al inicio">
          <img
            src="/HEADER.svg?v=20261118d"
            alt="TECHNOVA"
            class="h-14 w-auto object-contain sm:h-16"
          />
        </a>

        <nav aria-label="Principal" class="ml-6 hidden items-center gap-1 lg:flex">
          <a
            v-for="item in NAV"
            :key="item.href"
            :href="item.href"
            class="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {{ item.label }}
          </a>
        </nav>

        <div class="ml-auto flex items-center gap-1 sm:gap-2">
          <form role="search" class="relative hidden md:block" @submit.prevent="onSearchSubmit">
            <label for="header-search" class="sr-only">Buscar productos</label>
            <Search
              class="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              id="header-search"
              v-model="ui.search"
              type="search"
              placeholder="Buscar productos..."
              class="h-10 w-56 rounded-full border border-input bg-card pr-4 pl-10 text-sm transition-[width] outline-none placeholder:text-muted-foreground focus:w-72 focus:border-primary"
            />
          </form>

          <ThemeToggle />

          <button
            type="button"
            class="cart-button relative flex h-10 items-center gap-2 overflow-hidden rounded-full bg-secondary px-4 text-sm font-medium text-secondary-foreground transition-transform hover:scale-[1.03] active:scale-95"
            :aria-label="`Abrir carrito, ${cart.totalQuantity} ${cart.totalQuantity === 1 ? 'producto' : 'productos'}`"
            @click="ui.openCart()"
          >
            <span class="cart-icon-wrap relative flex size-4 shrink-0">
              <Package class="cart-product pointer-events-none absolute z-20 size-3" aria-hidden="true" />
              <svg
                class="cart-icon relative z-10 size-4"
                fill="currentColor"
                viewBox="0 0 576 512"
                aria-hidden="true"
              >
                <path
                  d="M0 24C0 10.7 10.7 0 24 0H69.5c22 0 41.5 12.8 50.6 32h411c26.3 0 45.5 25 38.6 50.4l-41 152.3c-8.5 31.4-37 53.3-69.5 53.3H170.7l5.4 28.5c2.2 11.3 12.1 19.5 23.6 19.5H488c13.3 0 24 10.7 24 24s-10.7 24-24 24H199.7c-34.6 0-64.3-24.6-70.7-58.5L77.4 54.5c-.7-3.8-4-6.5-7.9-6.5H24C10.7 48 0 37.3 0 24zm128 440a48 48 0 1 1 96 0 48 48 0 1 1-96 0zm336-48a48 48 0 1 1 0 96 48 48 0 1 1 0-96z"
                />
              </svg>
            </span>
            <span class="cart-label hidden sm:inline">Carrito</span>
            <span
              class="cart-count"
              :class="
                cn(
                  'flex min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold tabular-nums transition-colors',
                  cart.totalQuantity > 0
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary-foreground/15',
                )
              "
            >
              {{ cart.totalQuantity }}
            </span>
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.cart-product {
  opacity: 0;
  fill: currentColor;
  transform-origin: center;
  top: -0.75rem;
  left: 0.125rem;
}

.cart-button:hover .cart-product {
  animation: cart-product-slide 1.2s cubic-bezier(0.25, 0.46, 0.45, 0.94) both;
}

.cart-button:hover .cart-icon {
  animation: cart-icon-slide 1s cubic-bezier(0.25, 0.46, 0.45, 0.94) both;
}

@keyframes cart-product-slide {
  0% {
    transform: translateY(-28px) scale(0.7);
    opacity: 0;
  }

  100% {
    transform: translateY(0.9rem) rotate(-90deg) scale(0.7);
    opacity: 1;
  }
}

@keyframes cart-icon-slide {
  0% {
    transform: translateX(-10px);
    opacity: 0;
  }

  100% {
    transform: translateX(0);
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cart-button:hover .cart-product,
  .cart-button:hover .cart-icon {
    animation: none;
  }

  .cart-product {
    opacity: 0;
  }
}
</style>
