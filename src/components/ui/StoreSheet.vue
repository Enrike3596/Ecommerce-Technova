<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue'
import { X } from '@lucide/vue'
import { cn } from '@/lib/utils'

const props = withDefaults(
  defineProps<{
    open: boolean
    side?: 'left' | 'right'
    label?: string
    panelClass?: string
  }>(),
  {
    side: 'right',
    label: 'Panel',
    panelClass: 'w-3/4',
  },
)

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

const sideClass = computed(() =>
  props.side === 'left' ? 'inset-y-0 left-0 h-full border-r' : 'inset-y-0 right-0 h-full border-l',
)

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

    <Transition :name="`panel-${side}`">
      <div
        v-if="open"
        role="dialog"
        aria-modal="true"
        :aria-label="label"
        :class="
          cn(
            'fixed z-50 flex flex-col bg-background bg-clip-padding text-sm text-popover-foreground shadow-lg',
            sideClass,
            panelClass,
          )
        "
      >
        <slot />
        <button
          type="button"
          class="absolute top-3 right-3 flex size-7 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
          aria-label="Cerrar panel"
          @click="close"
        >
          <X class="size-4" aria-hidden="true" />
        </button>
      </div>
    </Transition>
  </Teleport>
</template>
