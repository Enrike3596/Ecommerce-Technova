<script setup lang="ts">
import { BadgeCheck, Star } from '@lucide/vue'
import { STORE_INFO } from '@/lib/format'

const REVIEWS = [
  {
    name: 'Camila Rodríguez',
    initials: 'CR',
    role: 'Cliente verificada',
    product: 'Aura ANC',
    text: 'La cancelación de ruido superó mis expectativas. Llegaron antes de lo prometido y la asesoría fue excelente.',
  },
  {
    name: 'Andrés Martínez',
    initials: 'AM',
    role: 'Cliente frecuente',
    product: 'Smartwatch Pro',
    text: 'Me ayudaron a elegir el reloj perfecto para mis entrenamientos. Atención rápida, clara y sin presión.',
  },
  {
    name: 'Laura Pérez',
    initials: 'LP',
    role: 'Cliente verificada',
    product: 'Dock de carga',
    text: 'La calidad se nota desde el empaque. Mi escritorio quedó mucho más organizado y carga todos mis dispositivos.',
  },
]

const RATING = '4.9'
const PURCHASES = '+500'

const whatsappHref = `https://wa.me/${STORE_INFO.whatsapp}?text=${encodeURIComponent(
  'Hola TECHNOVA, ya compré con ustedes y quiero contar mi experiencia.',
)}`
</script>

<template>
  <section
    id="nosotros"
    aria-labelledby="nosotros-title"
    class="testimonials-section relative isolate overflow-hidden border-y border-border/60 px-4 py-16 lg:px-8 lg:py-24"
  >
    <div class="mx-auto max-w-7xl">
      <header class="mx-auto mb-12 max-w-2xl text-center lg:mb-16">
        <p
          class="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3.5 py-1.5 text-[0.68rem] font-bold tracking-[0.18em] text-primary uppercase"
        >
          <span class="size-1.5 rounded-full bg-primary" aria-hidden="true"></span>
          Clientes reales
        </p>
        <h2
          id="nosotros-title"
          class="mt-5 font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-[3.25rem]"
        >
          Experiencias de nuestros clientes
        </h2>
        <div
          class="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-3 text-sm text-muted-foreground"
        >
          <div
            class="flex items-center gap-2.5 rounded-full border border-border/70 bg-card/70 py-1.5 pr-4 pl-3 shadow-sm backdrop-blur"
          >
            <div class="flex gap-0.5" role="img" aria-label="Calificación promedio 4.9 de 5">
              <Star
                v-for="i in 5"
                :key="i"
                class="size-4 fill-signal text-signal"
                aria-hidden="true"
              />
            </div>
            <span class="text-sm">
              <strong class="font-bold text-foreground">{{ RATING }}</strong> de 5
            </span>
          </div>
          <p>
            <strong class="font-bold text-foreground">{{ PURCHASES }}</strong> compras felices
          </p>
        </div>
      </header>

      <div class="grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-6">
        <figure
          v-for="(review, index) in REVIEWS"
          :key="review.name"
          class="testimonial-card relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-border/70 p-6 lg:p-8"
          :style="{ '--card-delay': `${index * 110}ms` }"
        >
          <div class="relative flex items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <div
                class="flex gap-0.5"
                role="img"
                :aria-label="`5 de 5 estrellas para ${review.product}`"
              >
                <Star
                  v-for="i in 5"
                  :key="i"
                  class="size-3.5 fill-signal text-signal"
                  aria-hidden="true"
                />
              </div>
              <span class="text-xs font-semibold tracking-wide text-foreground/60">5.0</span>
            </div>
            <span
              class="hidden max-w-[55%] truncate rounded-full border border-border/70 bg-background/60 px-3 py-1 text-[0.68rem] font-semibold tracking-wide text-muted-foreground uppercase backdrop-blur lg:inline-block"
            >
              {{ review.product }}
            </span>
          </div>

          <blockquote class="relative mt-7 flex-1">
            <p class="text-[0.975rem] leading-7 text-pretty text-foreground/85">
              “{{ review.text }}”
            </p>
          </blockquote>

          <figcaption
            class="relative mt-6 flex items-center gap-3 border-t border-border/60 pt-5 lg:mt-7"
          >
            <span
              class="avatar-ring flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/55 text-sm font-bold text-primary-foreground shadow-md shadow-primary/20 lg:size-12"
              aria-hidden="true"
            >
              {{ review.initials }}
            </span>
            <span class="min-w-0 flex-1">
              <span class="flex items-start gap-1.5">
                <span class="text-pretty text-sm font-semibold">{{ review.name }}</span>
                <BadgeCheck
                  class="mt-0.5 size-4 shrink-0 text-primary"
                  aria-label="Compra verificada"
                />
              </span>
              <span class="mt-0.5 block text-pretty text-xs leading-relaxed text-muted-foreground">
                {{ review.role }}<span class="lg:hidden"> · {{ review.product }}</span>
              </span>
            </span>
          </figcaption>
        </figure>
      </div>

      <p class="mt-10 text-center text-sm text-muted-foreground">
        ¿Ya compraste con nosotros?
        <a
          :href="whatsappHref"
          target="_blank"
          rel="noopener noreferrer"
          class="font-semibold text-primary underline-offset-4 transition-colors hover:text-primary/80 hover:underline"
        >
          Cuéntanos tu experiencia
        </a>
      </p>
    </div>
  </section>
</template>

<style scoped>
.testimonials-section {
  background:
    radial-gradient(
      ellipse 55% 45% at 8% 0%,
      color-mix(in oklab, var(--primary) 9%, transparent),
      transparent 72%
    ),
    radial-gradient(
      ellipse 45% 55% at 95% 100%,
      color-mix(in oklab, var(--signal) 12%, transparent),
      transparent 72%
    ),
    linear-gradient(
      180deg,
      var(--background),
      color-mix(in oklab, var(--muted) 45%, var(--background))
    );
}

.testimonial-card {
  background: linear-gradient(
    165deg,
    color-mix(in oklab, var(--card) 97%, transparent),
    color-mix(in oklab, var(--card) 82%, transparent)
  );
  box-shadow:
    0 1px 2px rgb(15 23 42 / 0.04),
    0 20px 45px -30px rgb(15 23 42 / 0.35);
  backdrop-filter: blur(14px);
  transition:
    transform 350ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 350ms ease,
    border-color 350ms ease;
  animation: card-enter 600ms var(--card-delay) both cubic-bezier(0.22, 1, 0.36, 1);
}

.testimonial-card::before {
  content: '';
  position: absolute;
  top: -55%;
  right: -25%;
  width: 65%;
  aspect-ratio: 1;
  border-radius: 9999px;
  background: radial-gradient(
    circle,
    color-mix(in oklab, var(--primary) 12%, transparent),
    transparent 68%
  );
  opacity: 0.55;
  pointer-events: none;
  transition: opacity 350ms ease;
}

.testimonial-card:hover::before {
  opacity: 1;
}

.testimonial-card:hover {
  transform: translateY(-6px);
  border-color: color-mix(in oklab, var(--primary) 38%, var(--border));
  box-shadow:
    0 2px 4px rgb(15 23 42 / 0.04),
    0 32px 65px -32px color-mix(in oklab, var(--primary) 55%, transparent);
}

.avatar-ring {
  outline: 4px solid color-mix(in oklab, var(--primary) 10%, transparent);
  outline-offset: 1px;
  transition: outline-color 350ms ease;
}

.testimonial-card:hover .avatar-ring {
  outline-color: color-mix(in oklab, var(--primary) 22%, transparent);
}

@keyframes card-enter {
  from {
    opacity: 0;
    transform: translateY(18px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .testimonial-card {
    animation: none;
    transition: none;
  }

  .testimonial-card:hover {
    transform: none;
  }

  .avatar-ring {
    transition: none;
  }
}
</style>
