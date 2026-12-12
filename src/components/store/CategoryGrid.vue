<script setup lang="ts">
import { computed } from 'vue'
import { ArrowUpRight } from '@lucide/vue'
import type { Category } from '@/types/store'
import { CATEGORY_DESCRIPTIONS, categoryImage } from '@/lib/format'
import { useUiStore } from '@/stores/ui'

const props = defineProps<{
  categories: Category[]
}>()

const ui = useUiStore()

const categories = computed(() =>
  props.categories.map((category) => ({
    ...category,
    image: categoryImage(category.name),
  })),
)

function select(name: string) {
  ui.focusCatalog(name)
}
</script>

<template>
  <section id="categorias" aria-labelledby="categorias-title" class="px-4 py-12 lg:px-8 lg:py-16">
    <div class="mx-auto flex max-w-7xl flex-col gap-8">
      <div class="flex flex-col gap-2">
        <p class="text-sm font-semibold tracking-wider text-primary uppercase">Explora</p>
        <h2
          id="categorias-title"
          class="font-display text-3xl font-bold tracking-tight text-balance lg:text-5xl"
        >
          Compra por categoría
        </h2>
      </div>
      <ul class="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <li v-for="category in categories" :key="category.name">
          <button
            type="button"
            class="group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border bg-card text-left transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/5"
            @click="select(category.name)"
          >
            <div class="relative aspect-square overflow-hidden bg-muted">
              <img
                v-if="category.image"
                :src="category.image"
                :alt="category.name"
                loading="lazy"
                class="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
            </div>
            <div class="flex items-center justify-between gap-2 p-4 lg:p-5">
              <div class="flex flex-col">
                <span class="font-display text-lg font-semibold">{{ category.name }}</span>
                <span class="text-sm text-muted-foreground">
                  {{
                    CATEGORY_DESCRIPTIONS[category.name] ?? `${category.productCount} productos`
                  }}
                </span>
              </div>
              <span
                class="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
              >
                <ArrowUpRight
                  class="size-4 transition-transform group-hover:rotate-45"
                  aria-hidden="true"
                />
              </span>
            </div>
          </button>
        </li>
      </ul>
    </div>
  </section>
</template>
