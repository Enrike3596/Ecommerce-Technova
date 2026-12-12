<script setup lang="ts">
import { Moon, Sun } from '@lucide/vue'
import { useThemeStore } from '@/stores/theme'

const theme = useThemeStore()
</script>

<template>
  <button
    type="button"
    class="relative flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
    :aria-label="theme.isDark ? 'Activar modo claro' : 'Activar modo oscuro'"
    @click="theme.toggle()"
  >
    <Sun
      class="size-5 scale-100 rotate-0 transition-transform duration-300 dark:scale-0 dark:-rotate-90"
    />
    <Moon
      class="absolute size-5 scale-0 rotate-90 transition-transform duration-300 dark:scale-100 dark:rotate-0"
    />
  </button>
</template>
