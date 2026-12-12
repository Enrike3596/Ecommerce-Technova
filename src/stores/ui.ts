import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export const useUiStore = defineStore('ui', () => {
  const cartOpen = ref(false)
  const search = ref('')
  const category = ref('Todos')

  function openCart() {
    cartOpen.value = true
  }

  function closeCart() {
    cartOpen.value = false
  }

  function focusCatalog(nextCategory?: string) {
    if (nextCategory) category.value = nextCategory
    document.getElementById('tienda')?.scrollIntoView({ behavior: 'smooth' })
  }

  const hasActiveFilters = computed(() => category.value !== 'Todos' || search.value.trim() !== '')

  return {
    cartOpen,
    search,
    category,
    hasActiveFilters,
    openCart,
    closeCart,
    focusCatalog,
  }
})
