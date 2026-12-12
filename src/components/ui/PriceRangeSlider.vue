<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    min?: number
    max?: number
    step?: number
    value: [number, number]
    label?: string
  }>(),
  {
    min: 0,
    max: 100,
    step: 1,
    label: 'Rango de precio',
  },
)

const emit = defineEmits<{
  'update:value': [value: [number, number]]
}>()

const span = computed(() => Math.max(1, props.max - props.min))

function percent(value: number) {
  return ((value - props.min) / span.value) * 100
}

function onMinInput(event: Event) {
  const next = Number((event.target as HTMLInputElement).value)
  emit('update:value', [Math.min(next, props.value[1]), props.value[1]])
}

function onMaxInput(event: Event) {
  const next = Number((event.target as HTMLInputElement).value)
  emit('update:value', [props.value[0], Math.max(next, props.value[0])])
}
</script>

<template>
  <div class="relative flex h-6 w-full touch-none items-center select-none">
    <div class="absolute h-1 w-full rounded-full bg-muted" aria-hidden="true" />
    <div
      class="absolute h-1 rounded-full bg-primary"
      :style="{ left: `${percent(value[0])}%`, right: `${100 - percent(value[1])}%` }"
      aria-hidden="true"
    />
    <input
      type="range"
      class="range-input"
      :min="min"
      :max="max"
      :step="step"
      :value="value[0]"
      :aria-label="`${label}: valor mínimo`"
      @input="onMinInput"
    />
    <input
      type="range"
      class="range-input"
      :min="min"
      :max="max"
      :step="step"
      :value="value[1]"
      :aria-label="`${label}: valor máximo`"
      @input="onMaxInput"
    />
  </div>
</template>
