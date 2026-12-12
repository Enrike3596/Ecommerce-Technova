<script setup lang="ts">
import WhatsAppIcon from '@/components/icons/WhatsAppIcon.vue'
import { STORE_INFO } from '@/lib/format'

const message = encodeURIComponent('Hola TECHNOVA, quiero información sobre un producto.')
const href = `https://wa.me/${STORE_INFO.whatsapp}?text=${message}`
</script>

<template>
  <a
    :href="href"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Escríbenos por WhatsApp"
    class="whatsapp-button group fixed right-5 bottom-5 z-30 flex size-12 items-center overflow-hidden rounded-full bg-whatsapp text-primary-foreground shadow-xl shadow-whatsapp/30 transition-[width,transform] duration-300 hover:w-44 focus-visible:w-44 active:scale-95 dark:text-background"
  >
    <span
      class="whatsapp-sign relative z-10 flex size-12 shrink-0 items-center justify-center transition-[width] duration-300"
    >
      <span class="whatsapp-pulse absolute inset-0 rounded-full bg-current" aria-hidden="true" />
      <WhatsAppIcon class="relative z-10 size-7" aria-hidden="true" />
    </span>
    <span
      class="whatsapp-text absolute right-0 z-10 flex w-32 items-center justify-center pr-3 text-sm font-semibold opacity-0 transition-[width,opacity] duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
    >
      ¿Te ayudamos?
    </span>
  </a>
</template>

<style scoped>
.whatsapp-pulse {
  opacity: 0.12;
  animation: whatsapp-pulse 3.2s ease-in-out infinite;
}

.whatsapp-button:hover .whatsapp-sign,
.whatsapp-button:focus-visible .whatsapp-sign {
  width: 30%;
}

.whatsapp-button:hover .whatsapp-text,
.whatsapp-button:focus-visible .whatsapp-text {
  width: 70%;
}

@keyframes whatsapp-pulse {
  0%,
  100% {
    opacity: 0.08;
  }

  50% {
    opacity: 0.22;
  }
}

@media (prefers-reduced-motion: reduce) {
  .whatsapp-button,
  .whatsapp-sign,
  .whatsapp-text,
  .whatsapp-pulse {
    transition: none;
    animation: none;
  }
}
</style>
