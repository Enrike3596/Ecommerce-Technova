<script setup lang="ts">
import { onMounted } from 'vue'
import AboutSection from '@/components/store/AboutSection.vue'
import BenefitsStrip from '@/components/store/BenefitsStrip.vue'
import CartSheet from '@/components/store/CartSheet.vue'
import CategoryGrid from '@/components/store/CategoryGrid.vue'
import HeroCarousel from '@/components/store/HeroCarousel.vue'
import ProductCatalog from '@/components/store/ProductCatalog.vue'
import SiteFooter from '@/components/store/SiteFooter.vue'
import SiteHeader from '@/components/store/SiteHeader.vue'
import WhatsAppButton from '@/components/store/WhatsAppButton.vue'
import { useCatalogStore } from '@/stores/catalog'

const catalog = useCatalogStore()

onMounted(() => catalog.load())
</script>

<template>
  <SiteHeader />
  <main>
    <HeroCarousel />
    <BenefitsStrip />
    <CategoryGrid v-if="catalog.categories.length > 0" :categories="catalog.categories" />
    <ProductCatalog
      :products="catalog.products"
      :loading="catalog.loading"
      :error="catalog.error"
      @retry="catalog.load(true)"
    />
    <AboutSection />
  </main>
  <SiteFooter />
  <CartSheet />
  <WhatsAppButton />
</template>
