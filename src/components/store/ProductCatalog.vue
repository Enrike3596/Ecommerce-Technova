<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from '@lucide/vue'
import StoreSheet from '@/components/ui/StoreSheet.vue'
import CatalogFilters from '@/components/store/CatalogFilters.vue'
import ProductCard from '@/components/store/ProductCard.vue'
import QuickViewDialog from '@/components/store/QuickViewDialog.vue'
import type { Product } from '@/types/store'
import { useUiStore } from '@/stores/ui'

type Sort = 'recientes' | 'precio-asc' | 'precio-desc' | 'descuento'

const props = withDefaults(
  defineProps<{
    products: Product[]
    loading?: boolean
    error?: string | null
  }>(),
  {
    loading: false,
    error: null,
  },
)

const emit = defineEmits<{
  retry: []
}>()

const SORTS: { value: Sort; label: string }[] = [
  { value: 'recientes', label: 'Más recientes' },
  { value: 'precio-asc', label: 'Precio: menor a mayor' },
  { value: 'precio-desc', label: 'Precio: mayor a menor' },
  { value: 'descuento', label: 'Mayor descuento' },
]

const ui = useUiStore()

const priceBounds = computed(() => {
  const prices = props.products.map((product) => product.price.amount)
  const currency = props.products[0]?.price.currencyCode ?? 'COP'
  const step = currency === 'COP' ? 10000 : 1
  const min = Math.floor(Math.min(...prices, 0) / step) * step
  const max = Math.max(Math.ceil(Math.max(...prices, 100) / step) * step, min + step)

  return { min, max, step, currency }
})

const currency = computed(() => priceBounds.value.currency)
const minPrice = computed(() => priceBounds.value.min)
const maxPrice = computed(() => priceBounds.value.max)

const range = ref<[number, number]>([priceBounds.value.min, priceBounds.value.max])
const tags = ref<string[]>([])
const sort = ref<Sort>('recientes')
const quickView = ref<Product | null>(null)
const favorites = ref<string[]>([])
const filtersOpen = ref(false)
const PAGE_SIZE = 15
const currentPage = ref(1)

watch(
  () => props.products,
  () => {
    range.value = [priceBounds.value.min, priceBounds.value.max]
    currentPage.value = 1
  },
)

const filtered = computed(() => {
  const query = ui.search.trim().toLowerCase()
  const list = props.products.filter((product) => {
    const price = product.price.amount
    if (ui.category !== 'Todos' && product.productType !== ui.category) return false
    if (price < range.value[0] || price > range.value[1]) return false
    if (tags.value.length > 0 && !tags.value.some((tag) => product.tags.includes(tag))) return false
    if (
      query &&
      !`${product.title} ${product.description} ${product.productType}`
        .toLowerCase()
        .includes(query)
    )
      return false
    return true
  })

  function discountOf(product: Product) {
    if (!product.compareAtPrice) return 0
    return 1 - product.price.amount / product.compareAtPrice.amount
  }

  return [...list].sort((a, b) => {
    if (sort.value === 'precio-asc') return a.price.amount - b.price.amount
    if (sort.value === 'precio-desc') return b.price.amount - a.price.amount
    if (sort.value === 'descuento') return discountOf(b) - discountOf(a)
    return b.createdAt.localeCompare(a.createdAt)
  })
})

const totalPages = computed(() => Math.ceil(filtered.value.length / PAGE_SIZE))

const paginatedProducts = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE
  return filtered.value.slice(start, start + PAGE_SIZE)
})

const visiblePages = computed<(number | 'ellipsis')[]>(() => {
  const total = totalPages.value
  const current = currentPage.value

  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  const pages: (number | 'ellipsis')[] = [1]

  if (current > 4) pages.push('ellipsis')

  const first = Math.max(2, current - 1)
  const last = Math.min(total - 1, current + 1)
  for (let page = first; page <= last; page++) pages.push(page)

  if (current < total - 3) pages.push('ellipsis')

  pages.push(total)
  return pages
})

const visibleRange = computed(() => {
  if (filtered.value.length === 0) return null
  const start = (currentPage.value - 1) * PAGE_SIZE + 1
  const end = Math.min(currentPage.value * PAGE_SIZE, filtered.value.length)
  return { start, end, total: filtered.value.length }
})

watch(
  [() => ui.category, () => ui.search, range, tags, sort],
  () => {
    currentPage.value = 1
  },
)

watch(totalPages, (total) => {
  if (currentPage.value > total) currentPage.value = Math.max(1, total)
})

const activeFilters = computed(
  () =>
    (ui.category !== 'Todos' ? 1 : 0) +
    tags.value.length +
    (range.value[0] !== minPrice.value || range.value[1] !== maxPrice.value ? 1 : 0) +
    (ui.search ? 1 : 0),
)

function reset() {
  ui.category = 'Todos'
  tags.value = []
  range.value = [minPrice.value, maxPrice.value]
  ui.search = ''
  currentPage.value = 1
}

function onSort(event: Event) {
  sort.value = (event.target as HTMLSelectElement).value as Sort
  currentPage.value = 1
}

function goToPage(page: number) {
  if (page < 1 || page > totalPages.value || page === currentPage.value) return
  currentPage.value = page
  document.getElementById('tienda')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function toggleFavorite(id: string) {
  favorites.value = favorites.value.includes(id)
    ? favorites.value.filter((item) => item !== id)
    : [...favorites.value, id]
}
</script>

<template>
  <section id="tienda" aria-labelledby="tienda-title" class="px-4 py-12 lg:px-8 lg:py-16">
    <div class="mx-auto flex max-w-7xl flex-col gap-8">
      <div class="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div class="flex flex-col gap-2">
          <p class="text-sm font-semibold tracking-wider text-primary uppercase">Tienda</p>
          <h2
            id="tienda-title"
            class="font-display text-3xl font-bold tracking-tight text-balance lg:text-5xl"
          >
            Todos los productos
          </h2>
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium hover:bg-muted lg:hidden"
            @click="filtersOpen = true"
          >
            <SlidersHorizontal class="size-4" aria-hidden="true" />
            Filtros
            <span
              v-if="activeFilters > 0"
              class="flex size-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground"
            >
              {{ activeFilters }}
            </span>
          </button>
          <label for="sort" class="sr-only">Ordenar por</label>
          <select
            id="sort"
            :value="sort"
            class="h-11 rounded-full border bg-card px-4 text-sm font-medium outline-none focus:border-primary"
            @change="onSort"
          >
            <option v-for="option in SORTS" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </select>
        </div>
      </div>

      <div class="flex gap-10">
        <aside aria-label="Filtros" class="hidden w-64 shrink-0 lg:block">
          <div class="sticky top-32">
            <CatalogFilters
              :products="products"
              :tags="tags"
              :range="range"
              :min-price="minPrice"
              :max-price="maxPrice"
              :currency="currency"
              @update:tags="tags = $event"
              @update:range="range = $event"
              @reset="reset"
            />
          </div>
        </aside>

        <div class="flex flex-1 flex-col gap-6">
          <div class="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span v-if="loading" aria-live="polite">Cargando productos…</span>
            <span v-else-if="!error" aria-live="polite">
              {{ filtered.length }} {{ filtered.length === 1 ? 'producto' : 'productos' }}
            </span>
            <button
              v-if="ui.search"
              type="button"
              class="flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-foreground"
              @click="ui.search = ''"
            >
              {{ `"${ui.search}"` }}
              <X class="size-3" aria-label="Quitar búsqueda" />
            </button>
          </div>

          <ul v-if="loading" class="grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-6" aria-hidden="true">
            <li v-for="index in 6" :key="index" class="overflow-hidden rounded-2xl border">
              <div class="aspect-square animate-pulse bg-muted" />
              <div class="flex flex-col gap-3 p-4">
                <div class="h-3 w-24 animate-pulse rounded-full bg-muted" />
                <div class="h-4 w-3/4 animate-pulse rounded-full bg-muted" />
                <div class="h-9 w-full animate-pulse rounded-full bg-muted" />
              </div>
            </li>
          </ul>

          <div
            v-else-if="error"
            class="flex flex-col items-center gap-4 rounded-2xl border border-dashed px-6 py-20 text-center"
          >
            <p class="font-display text-xl font-semibold">No pudimos cargar el catálogo</p>
            <p class="max-w-sm text-sm leading-relaxed text-muted-foreground">{{ error }}</p>
            <button
              type="button"
              class="h-11 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground"
              @click="emit('retry')"
            >
              Reintentar
            </button>
          </div>

          <ul v-else-if="filtered.length > 0" class="grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-6">
            <li
              v-for="product in paginatedProducts"
              :key="product.id"
              class="animate-in fade-in slide-in-from-bottom-2 duration-500"
            >
              <ProductCard
                :product="product"
                :favorite="favorites.includes(product.id)"
                @quick-view="quickView = $event"
                @toggle-favorite="toggleFavorite"
              />
            </li>
          </ul>

          <nav
            v-if="totalPages > 1 && visibleRange"
            aria-label="Paginación del catálogo"
            class="flex flex-col items-center justify-between gap-4 border-t pt-6 sm:flex-row"
          >
            <p class="text-sm text-muted-foreground" aria-live="polite">
              Mostrando {{ visibleRange.start }}–{{ visibleRange.end }} de
              {{ visibleRange.total }} productos
            </p>

            <div class="flex items-center gap-1">
              <button
                type="button"
                class="flex size-10 items-center justify-center rounded-full border transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                :disabled="currentPage === 1"
                aria-label="Página anterior"
                @click="goToPage(currentPage - 1)"
              >
                <ChevronLeft class="size-4" aria-hidden="true" />
              </button>

              <template v-for="(page, index) in visiblePages" :key="`${page}-${index}`">
                <span
                  v-if="page === 'ellipsis'"
                  class="flex size-10 items-center justify-center text-sm text-muted-foreground"
                  aria-hidden="true"
                >
                  …
                </span>
                <button
                  v-else
                  type="button"
                  class="flex size-10 items-center justify-center rounded-full text-sm font-semibold transition-colors"
                  :class="
                    page === currentPage
                      ? 'bg-primary text-primary-foreground'
                      : 'border hover:bg-muted'
                  "
                  :aria-current="page === currentPage ? 'page' : undefined"
                  :aria-label="`Ir a la página ${page}`"
                  @click="goToPage(page)"
                >
                  {{ page }}
                </button>
              </template>

              <button
                type="button"
                class="flex size-10 items-center justify-center rounded-full border transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                :disabled="currentPage === totalPages"
                aria-label="Página siguiente"
                @click="goToPage(currentPage + 1)"
              >
                <ChevronRight class="size-4" aria-hidden="true" />
              </button>
            </div>
          </nav>

          <div
            v-else
            class="flex flex-col items-center gap-4 rounded-2xl border border-dashed px-6 py-20 text-center"
          >
            <p class="font-display text-xl font-semibold">No encontramos productos</p>
            <p class="max-w-sm text-sm leading-relaxed text-muted-foreground">
              Prueba ajustando los filtros o buscando con otras palabras.
            </p>
            <button
              type="button"
              class="h-11 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground"
              @click="reset"
            >
              Ver todos los productos
            </button>
          </div>
        </div>
      </div>
    </div>

    <StoreSheet
      v-model:open="filtersOpen"
      side="left"
      label="Filtros de productos"
      panel-class="w-80 overflow-y-auto"
    >
      <div class="flex flex-col gap-0.5 p-4">
        <p class="font-display text-xl">Filtros</p>
      </div>
      <div class="px-4 pb-8">
        <CatalogFilters
          :products="products"
          :tags="tags"
          :range="range"
          :min-price="minPrice"
          :max-price="maxPrice"
          :currency="currency"
          @update:tags="tags = $event"
          @update:range="range = $event"
          @reset="reset"
        />
      </div>
    </StoreSheet>

    <QuickViewDialog :product="quickView" @close="quickView = null" />
  </section>
</template>
