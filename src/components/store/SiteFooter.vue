<script setup lang="ts">
import { Clock, Mail, MapPin, Phone } from '@lucide/vue'
import FacebookIcon from '@/components/icons/FacebookIcon.vue'
import InstagramIcon from '@/components/icons/InstagramIcon.vue'
import TikTokIcon from '@/components/icons/TikTokIcon.vue'
import YouTubeIcon from '@/components/icons/YouTubeIcon.vue'
import { STORE_INFO } from '@/lib/format'

const SOCIALS = [
  {
    label: 'Instagram',
    href: 'https://instagram.com',
    icon: InstagramIcon,
    color: '#e4405f',
    gradient:
      'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
  },
  { label: 'Facebook', href: 'https://facebook.com', icon: FacebookIcon, color: '#1877f2' },
  {
    label: 'TikTok',
    href: 'https://tiktok.com',
    icon: TikTokIcon,
    color: '#25f4ee',
    foreground: '#000000',
    gradient: 'linear-gradient(135deg, #25f4ee 0%, #fe2c55 100%)',
  },
  { label: 'YouTube', href: 'https://youtube.com', icon: YouTubeIcon, color: '#ff0000' },
]

const LINKS = [
  {
    title: 'Tienda',
    items: [
      { label: 'Audio', href: '#tienda' },
      { label: 'Parlantes', href: '#tienda' },
      { label: 'Wearables', href: '#tienda' },
      { label: 'Accesorios', href: '#tienda' },
    ],
  },
  {
    title: 'Ayuda',
    items: [
      { label: 'Envíos', href: '#contacto' },
      { label: 'Devoluciones', href: '#contacto' },
      { label: 'Garantía', href: '#contacto' },
      { label: 'Preguntas frecuentes', href: '#contacto' },
    ],
  },
]

const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(STORE_INFO.mapQuery)}&output=embed`
const year = new Date().getFullYear()
</script>

<template>
  <footer id="contacto" class="mt-12 bg-secondary text-secondary-foreground">
    <div class="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-16 lg:px-8">
      <div class="grid gap-12 lg:grid-cols-12">
        <div class="flex flex-col gap-6 lg:col-span-4">
          <a href="#inicio" class="flex w-fit items-center" aria-label="TECHNOVA, ir al inicio">
            <img
              src="/HEADER-DARK.svg?v=20261118d"
              alt="TECHNOVA"
              class="h-14 w-auto object-contain sm:h-16"
            />
          </a>
          <p class="max-w-xs leading-relaxed opacity-70">
            Audio, wearables y accesorios de carga seleccionados para quienes viven conectados.
          </p>
          <ul class="flex gap-2" aria-label="Redes sociales">
            <li v-for="social in SOCIALS" :key="social.label">
              <a
                :href="social.href"
                target="_blank"
                rel="noopener noreferrer"
                :aria-label="social.label"
                :style="{
                  '--social-color': social.color,
                  '--social-gradient': social.gradient ?? 'none',
                  '--social-foreground': social.foreground ?? '#ffffff',
                }"
                class="social-link flex size-11 items-center justify-center rounded-full border border-secondary-foreground/15 transition-all hover:-translate-y-0.5"
              >
                <component :is="social.icon" class="size-5" />
              </a>
            </li>
          </ul>
        </div>

        <div class="grid grid-cols-2 gap-8 lg:col-span-3">
          <nav
            v-for="group in LINKS"
            :key="group.title"
            :aria-label="group.title"
            class="flex flex-col gap-4"
          >
            <h3 class="font-display font-semibold">{{ group.title }}</h3>
            <ul class="flex flex-col gap-3">
              <li v-for="item in group.items" :key="item.label">
                <a
                  :href="item.href"
                  class="text-sm opacity-70 transition-opacity hover:opacity-100"
                >
                  {{ item.label }}
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div class="flex flex-col gap-4 lg:col-span-5">
          <h3 class="font-display font-semibold">Visítanos</h3>
          <div class="overflow-hidden rounded-2xl border border-secondary-foreground/15">
            <iframe
              :title="`Mapa de la tienda TECHNOVA en ${STORE_INFO.address}`"
              :src="mapUrl"
              class="h-56 w-full grayscale-[40%]"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
            />
          </div>
          <ul class="grid gap-3 text-sm sm:grid-cols-2">
            <li class="flex items-start gap-3">
              <MapPin class="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span class="opacity-80">{{ STORE_INFO.address }}</span>
            </li>
            <li class="flex items-start gap-3">
              <Clock class="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span class="opacity-80">Lun a Sáb, 9:00 a 19:00</span>
            </li>
            <li class="flex items-center gap-3">
              <Phone class="size-4 shrink-0 text-primary" aria-hidden="true" />
              <a :href="`tel:+${STORE_INFO.whatsapp}`" class="opacity-80 hover:opacity-100">
                {{ STORE_INFO.whatsappDisplay }}
              </a>
            </li>
            <li class="flex items-center gap-3">
              <Mail class="size-4 shrink-0 text-primary" aria-hidden="true" />
              <a :href="`mailto:${STORE_INFO.email}`" class="opacity-80 hover:opacity-100">
                {{ STORE_INFO.email }}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div
        class="flex flex-col justify-between gap-4 border-t border-secondary-foreground/15 pt-8 text-sm opacity-60 sm:flex-row"
      >
        <p>© {{ year }} TECHNOVA. Todos los derechos reservados.</p>
        <p>Términos y condiciones · Política de privacidad</p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.social-link:hover,
.social-link:focus-visible {
  background-color: var(--social-color);
  background-image: var(--social-gradient);
  border-color: transparent;
  color: var(--social-foreground);
}
</style>
