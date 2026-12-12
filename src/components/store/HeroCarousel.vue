<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from '@lucide/vue'
import { useUiStore } from '@/stores/ui'
import { useCatalogStore } from '@/stores/catalog'
import { cn } from '@/lib/utils'

const SLIDES = [
  {
    image: '/hero/slide-audio.png',
    alt: 'Persona escuchando música con audífonos inalámbricos en su apartamento',
    eyebrow: 'Nueva colección de audio',
    title: 'Tu música, sin ruido alrededor.',
    text: 'Cancelación activa de ruido y 40 horas de batería en los nuevos Aura ANC.',
    cta: 'Ver audio',
    category: 'Audio',
  },
  {
    image: '/hero/slide-wearables.png',
    alt: 'Corredor con reloj inteligente al atardecer en la ciudad',
    eyebrow: 'Wearables',
    title: 'Cada paso, medido con precisión.',
    text: 'GPS, pantalla AMOLED y monitoreo de sueño. Hasta 25% de descuento esta semana.',
    cta: 'Ver wearables',
    category: 'Wearables',
  },
  {
    image: '/hero/slide-home.png',
    alt: 'Parlante inteligente y base de carga sobre una mesa de nogal',
    eyebrow: 'Para tu hogar',
    title: 'Sonido que llena cada espacio.',
    text: 'Parlantes inteligentes y bases de carga que se ven tan bien como suenan.',
    cta: 'Ver parlantes',
    category: 'Parlantes',
  },
]

const INTERVAL = 6000

const index = ref(0)
const playing = ref(true)
const ui = useUiStore()
const catalog = useCatalogStore()

const progressKey = computed(() => `${index.value}-${playing.value}`)

let timer: ReturnType<typeof setInterval> | undefined

function startTimer() {
  stopTimer()
  if (!playing.value) return
  timer = setInterval(() => {
    index.value = (index.value + 1) % SLIDES.length
  }, INTERVAL)
}

function stopTimer() {
  if (timer) {
    clearInterval(timer)
    timer = undefined
  }
}

function go(next: number) {
  index.value = (next + SLIDES.length) % SLIDES.length
  if (playing.value) startTimer()
}

function togglePlaying() {
  playing.value = !playing.value
}

function shop(category: string) {
  // Las categorías del hero son de marketing: si el catálogo real no tiene una
  // equivalente, se muestra la tienda completa en lugar de un filtro vacío.
  const exists = catalog.categories.some((item) => item.name === category)
  ui.focusCatalog(exists ? category : 'Todos')
}

watch(playing, startTimer, { immediate: true })

onBeforeUnmount(stopTimer)
</script>

<template>
  <section
    id="inicio"
    aria-roledescription="carrusel"
    aria-label="Destacados"
    class="px-4 pt-4 lg:px-8"
  >
    <div
      class="relative mx-auto h-[560px] max-w-7xl overflow-hidden rounded-3xl bg-secondary lg:h-[620px]"
    >
      <div
        v-for="(slide, i) in SLIDES"
        :key="slide.image"
        role="group"
        aria-roledescription="diapositiva"
        :aria-label="`${i + 1} de ${SLIDES.length}`"
        :aria-hidden="i !== index"
        :class="
          cn(
            'absolute inset-0 transition-opacity duration-1000 ease-out',
            i === index ? 'opacity-100' : 'pointer-events-none opacity-0',
          )
        "
      >
        <img
          :src="slide.image"
          :alt="slide.alt"
          :fetchpriority="i === 0 ? 'high' : 'auto'"
          :loading="i === 0 ? 'eager' : 'lazy'"
          class="absolute inset-0 h-full w-full object-cover"
          :class="
            cn(
              'transition-transform duration-[7000ms] ease-out',
              i === index ? 'scale-105' : 'scale-100',
            )
          "
        />
        <div class="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent" />
        <div
          class="relative flex h-full max-w-2xl flex-col justify-end gap-5 p-8 pb-24 text-white sm:p-12 sm:pb-28 lg:justify-center lg:p-16"
        >
          <span
            :class="
              cn(
                'w-fit rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs font-medium tracking-wider uppercase backdrop-blur transition-all duration-700',
                i === index ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0',
              )
            "
          >
            {{ slide.eyebrow }}
          </span>
          <h2
            :class="
              cn(
                'font-display text-4xl leading-[1.05] font-bold tracking-tight text-balance transition-all delay-100 duration-700 sm:text-5xl lg:text-7xl',
                i === index ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0',
              )
            "
          >
            {{ slide.title }}
          </h2>
          <p
            :class="
              cn(
                'max-w-md text-base leading-relaxed text-pretty text-white/80 transition-all delay-200 duration-700 sm:text-lg',
                i === index ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0',
              )
            "
          >
            {{ slide.text }}
          </p>
          <div
            :class="
              cn(
                'flex flex-wrap gap-3 transition-all delay-300 duration-700',
                i === index ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0',
              )
            "
          >
            <button
              type="button"
              :tabindex="i === index ? 0 : -1"
              class="group flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.03] active:scale-95"
              @click="shop(slide.category)"
            >
              {{ slide.cta }}
              <ArrowRight class="size-4 transition-transform group-hover:translate-x-1" />
            </button>
            <a
              href="#tienda"
              :tabindex="i === index ? 0 : -1"
              class="flex h-12 items-center rounded-full border border-white/40 px-6 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-black"
            >
              Ver todo
            </a>
          </div>
        </div>
      </div>

      <div
        class="absolute right-6 bottom-6 left-6 flex items-center justify-between gap-4 sm:right-10 sm:left-12 lg:left-16"
      >
        <div class="flex items-center gap-2">
          <button
            v-for="(slide, i) in SLIDES"
            :key="slide.image"
            type="button"
            class="relative h-1.5 w-10 overflow-hidden rounded-full bg-white/30 sm:w-16"
            :aria-label="`Ir a la diapositiva ${i + 1}`"
            :aria-current="i === index"
            @click="go(i)"
          >
            <span
              :key="progressKey"
              :class="
                cn(
                  'absolute inset-y-0 left-0 rounded-full bg-white',
                  i < index && 'w-full',
                  i > index && 'w-0',
                )
              "
              :style="
                i === index
                  ? playing
                    ? { animation: `hero-progress ${INTERVAL}ms linear forwards` }
                    : { width: '100%' }
                  : undefined
              "
            />
          </button>
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            :aria-label="playing ? 'Pausar carrusel' : 'Reproducir carrusel'"
            class="flex size-10 items-center justify-center rounded-full border border-white/30 text-white backdrop-blur transition-colors hover:bg-white hover:text-black"
            @click="togglePlaying"
          >
            <Pause v-if="playing" class="size-4" />
            <Play v-else class="size-4" />
          </button>
          <button
            type="button"
            aria-label="Diapositiva anterior"
            class="flex size-10 items-center justify-center rounded-full border border-white/30 text-white backdrop-blur transition-colors hover:bg-white hover:text-black"
            @click="go(index - 1)"
          >
            <ChevronLeft class="size-5" />
          </button>
          <button
            type="button"
            aria-label="Siguiente diapositiva"
            class="flex size-10 items-center justify-center rounded-full border border-white/30 text-white backdrop-blur transition-colors hover:bg-white hover:text-black"
            @click="go(index + 1)"
          >
            <ChevronRight class="size-5" />
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
