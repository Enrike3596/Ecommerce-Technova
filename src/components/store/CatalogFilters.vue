<script setup lang="ts">
import { computed } from 'vue'
import { X } from '@lucide/vue'
import PriceRangeSlider from '@/components/ui/PriceRangeSlider.vue'
import type { Product } from '@/types/store'
import { formatMoney } from '@/lib/format'
import { useUiStore } from '@/stores/ui'
import { cn } from '@/lib/utils'

const props = defineProps<{
  products: Product[]
  tags: string[]
  range: [number, number]
  minPrice: number
  maxPrice: number
  currency: string
}>()

const emit = defineEmits<{
  'update:tags': [tags: string[]]
  'update:range': [range: [number, number]]
  reset: []
}>()

const TAGS = [
  { value: 'destacado', label: 'Destacados' },
  { value: 'nuevo', label: 'Nuevos' },
  { value: 'oferta', label: 'En oferta' },
]

const ui = useUiStore()

const categories = computed(() => [
  'Todos',
  ...Array.from(new Set(props.products.map((product) => product.productType))),
])

// El backend aún no maneja etiquetas: si ningún producto las tiene, la
// sección de colecciones no se muestra para evitar filtros vacíos.
const availableTags = computed(() =>
  TAGS.filter((tag) => props.products.some((product) => product.tags.includes(tag.value))),
)

const priceStep = computed(() => (props.currency === 'COP' ? 10000 : 1))

const activeFilters = computed(
  () =>
    (ui.category !== 'Todos' ? 1 : 0) +
    props.tags.length +
    (props.range[0] !== props.minPrice || props.range[1] !== props.maxPrice ? 1 : 0) +
    (ui.search ? 1 : 0),
)

function countFor(category: string) {
  return category === 'Todos'
    ? props.products.length
    : props.products.filter((product) => product.productType === category).length
}

function toggleTag(tag: string) {
  const next = props.tags.includes(tag)
    ? props.tags.filter((item) => item !== tag)
    : [...props.tags, tag]
  emit('update:tags', next)
}
</script>

<template>
  <div class="flex flex-col gap-8">
    <fieldset class="flex flex-col gap-3">
      <legend class="mb-3 text-sm font-semibold">Categoría</legend>
      <label
        v-for="category in categories"
        :key="category"
        :class="
          cn(
            'flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-colors',
            ui.category === category ? 'bg-secondary text-secondary-foreground' : 'hover:bg-muted',
          )
        "
      >
        <span class="flex items-center gap-3">
          <input
            type="radio"
            name="category"
            :value="category"
            :checked="ui.category === category"
            class="sr-only"
            @change="ui.category = category"
          />
          {{ category }}
        </span>
        <span class="text-xs tabular-nums opacity-70">{{ countFor(category) }}</span>
      </label>
    </fieldset>

    <fieldset class="flex flex-col gap-4">
      <legend class="mb-3 text-sm font-semibold">Precio</legend>
      <PriceRangeSlider
        :min="minPrice"
        :max="maxPrice"
        :step="priceStep"
        :value="range"
        label="Rango de precio"
        @update:value="emit('update:range', $event)"
      />
      <div class="flex items-center justify-between text-sm text-muted-foreground tabular-nums">
        <span>{{ formatMoney(range[0], currency) }}</span>
        <span>{{ formatMoney(range[1], currency) }}</span>
      </div>
    </fieldset>

    <fieldset v-if="availableTags.length > 0" class="flex flex-col gap-3">
      <legend class="mb-3 text-sm font-semibold">Colección</legend>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="tag in availableTags"
          :key="tag.value"
          type="button"
          :aria-pressed="tags.includes(tag.value)"
          :class="
            cn(
              'rounded-full border px-4 py-2 text-sm font-medium transition-colors',
              tags.includes(tag.value)
                ? 'border-primary bg-primary text-primary-foreground'
                : 'hover:border-foreground/40',
            )
          "
          @click="toggleTag(tag.value)"
        >
          {{ tag.label }}
        </button>
      </div>
    </fieldset>

    <button
      v-if="activeFilters > 0"
      type="button"
      class="flex h-11 items-center justify-center gap-2 rounded-full border text-sm font-medium transition-colors hover:bg-muted"
      @click="emit('reset')"
    >
      <X class="size-4" aria-hidden="true" />
      Limpiar filtros
    </button>
  </div>
</template>
