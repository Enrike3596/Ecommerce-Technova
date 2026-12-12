<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'
import { X } from '@lucide/vue'
import { cn } from '@/lib/utils'

const props = withDefaults(
  defineProps<{
    open: boolean
    label?: string
    panelClass?: string
  }>(),
  {
    label: 'Diálogo',
    panelClass: 'gap-4 p-4 sm:max-w-sm',
  },
)

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

function close() {
  emit('update:open', false)
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
}

let scrollLocked = false

watch(
  () => props.open,
  (open) => {
    if (open) {
      if (!scrollLocked) {
        document.body.style.overflow = 'hidden'
        scrollLocked = true
      }
      window.addEventListener('keydown', onKeydown)
      return
    }
    window.removeEventListener('keydown', onKeydown)
    if (scrollLocked) {
      document.body.style.overflow = ''
      scrollLocked = false
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (scrollLocked) document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition name="overlay">
      <div
        v-if="open"
        class="fixed inset-0 z-50 bg-black/20 backdrop-blur-xs"
        aria-hidden="true"
        @click="close"
      />
    </Transition>

    <Transition name="dialog">
      <div
        v-if="open"
        role="dialog"
        aria-modal="true"
        :aria-label="label"
        :class="
          cn(
            'fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-xl bg-popover text-sm text-popover-foreground ring-1 ring-foreground/10 outline-none',
            panelClass,
          )
        "
      >
        <slot />
        <button
          type="button"
          class="absolute top-2 right-2 flex size-7 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
          aria-label="Cerrar"
          @click="close"
        >
          <X class="size-4" aria-hidden="true" />
        </button>
      </div>
    </Transition>
  </Teleport>
</template>
