import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { ApiError } from '@/lib/api'
import { fetchCategories, fetchProducts } from '@/services/catalog'
import type { Category, Product } from '@/types/store'

export const useCatalogStore = defineStore('catalog', () => {
  const products = ref<Product[]>([])
  const categories = ref<Category[]>([])
  const loading = ref(false)
  const loaded = ref(false)
  const error = ref<string | null>(null)

  async function load(force = false) {
    if (loading.value) return
    if (loaded.value && !force) return

    loading.value = true
    error.value = null

    try {
      const [nextProducts, nextCategories] = await Promise.all([fetchProducts(), fetchCategories()])

      products.value = nextProducts
      categories.value = nextCategories
      loaded.value = true
    } catch (exception) {
      error.value =
        exception instanceof ApiError
          ? exception.message
          : 'No se pudo cargar el catálogo. Inténtalo de nuevo.'
    } finally {
      loading.value = false
    }
  }

  const isEmpty = computed(() => loaded.value && products.value.length === 0)

  return {
    products,
    categories,
    loading,
    loaded,
    error,
    isEmpty,
    load,
  }
})
