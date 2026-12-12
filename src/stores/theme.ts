import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

const STORAGE_KEY = 'TECHNOVA-theme'

export const useThemeStore = defineStore('theme', () => {
  const isDark = ref(false)

  const mode = computed(() => (isDark.value ? 'dark' : 'light'))

  function apply(dark: boolean) {
    isDark.value = dark
    const root = document.documentElement
    root.classList.toggle('dark', dark)
    root.style.colorScheme = dark ? 'dark' : 'light'
  }

  function init() {
    const stored = localStorage.getItem(STORAGE_KEY)
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    apply(stored ? stored === 'dark' : prefersDark)
  }

  function toggle() {
    apply(!isDark.value)
    localStorage.setItem(STORAGE_KEY, isDark.value ? 'dark' : 'light')
  }

  return { isDark, mode, init, toggle }
})
