<script setup lang="ts">
import { CreditCard, Headphones, RotateCcw, ShieldCheck } from '@lucide/vue'

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: 'Garantía de 12 meses',
    text: 'Cambio directo por defectos de fábrica',
  },
  { icon: RotateCcw, title: '30 días para devolver', text: 'Sin preguntas, con envío de retorno' },
  { icon: CreditCard, title: 'Pago seguro', text: 'Tarjetas, PSE y pagos en cuotas' },
  { icon: Headphones, title: 'Asesoría experta', text: 'Te ayudamos a elegir por WhatsApp' },
]
</script>

<template>
  <section aria-label="Beneficios" class="px-4 py-10 lg:px-8">
    <div class="benefits-card relative mx-auto max-w-7xl">
      <div class="benefits-blob" aria-hidden="true"></div>
      <ul
        class="benefits-surface relative z-10 grid grid-cols-2 gap-px overflow-hidden rounded-[calc(1rem-5px)] border border-border/70 bg-border/80 backdrop-blur-xl lg:grid-cols-4"
      >
        <li
          v-for="benefit in BENEFITS"
          :key="benefit.title"
          class="flex flex-col gap-3 bg-card/95 p-5 sm:flex-row sm:items-center sm:gap-4 lg:p-6"
        >
          <span
            class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground"
          >
            <component :is="benefit.icon" class="size-5" aria-hidden="true" />
          </span>
          <div class="flex flex-col gap-0.5">
            <h3 class="text-sm font-semibold">{{ benefit.title }}</h3>
            <p class="text-sm leading-relaxed text-muted-foreground">{{ benefit.text }}</p>
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.benefits-card {
  overflow: hidden;
  padding: 5px;
  border-radius: 1rem;
  isolation: isolate;
  box-shadow:
    20px 20px 60px color-mix(in oklch, var(--foreground) 12%, transparent),
    -20px -20px 60px color-mix(in oklch, white 70%, transparent);
}

.benefits-blob {
  position: absolute;
  z-index: 0;
  top: 0;
  left: 0;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: var(--primary);
  filter: blur(12px);
  opacity: 0.9;
  animation: blob-bounce 5s infinite ease;
}

@keyframes blob-bounce {
  0% {
    top: 0;
    left: 0;
    transform: translate(-50%, -50%);
  }

  25% {
    top: 0;
    left: 100%;
    transform: translate(-50%, -50%);
  }

  50% {
    top: 100%;
    left: 100%;
    transform: translate(-50%, -50%);
  }

  75% {
    top: 100%;
    left: 0;
    transform: translate(-50%, -50%);
  }

  100% {
    top: 0;
    left: 0;
    transform: translate(-50%, -50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .benefits-blob {
    animation: none;
  }
}
</style>
