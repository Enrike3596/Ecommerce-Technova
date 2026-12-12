export function formatMoney(amount: string | number, currencyCode: string) {
  const fractionDigits = currencyCode === 'COP' ? 0 : 2

  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(Number(amount))
}

export const CATEGORY_LABELS: Record<string, string> = {
  Audio: 'Audio',
  Parlantes: 'Parlantes',
  Wearables: 'Wearables',
  Accesorios: 'Accesorios',
}

export const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  Audio: 'Audífonos y earbuds',
  Parlantes: 'Portátiles y para casa',
  Wearables: 'Relojes y bandas',
  Accesorios: 'Carga y energía',
}

export const CATEGORY_IMAGES: Record<string, string> = {
  accesorios: '/category/Accesorios-gamers.png',
  'accesorios gamers': '/category/Accesorios-gamers.png',
  'accesorios gaming': '/category/Accesorios-gamers.png',
  gaming: '/category/Accesorios-gamers.png',
  computadores: '/category/Computadores.jpg',
  computadora: '/category/Computadores.jpg',
  computacion: '/category/Computadores.jpg',
  tecnología: '/category/Computadores.jpg',
  tecnologia: '/category/Computadores.jpg',
  'hogar inteligente': '/category/Hogar-Inteligente.png',
  hogar: '/category/Hogar-Inteligente.png',
  'smart home': '/category/Hogar-Inteligente.png',
  smartphone: '/category/Smartphone.png',
  smartphones: '/category/Smartphone.png',
  celulares: '/category/Smartphone.png',
  celular: '/category/Smartphone.png',
  wearables: '/category/Wearables.png',
  wearable: '/category/Wearables.png',
  relojes: '/category/Wearables.png',
  'relojes inteligentes': '/category/Wearables.png',
  'tecnologia wearable': '/category/Wearables.png',
  'tecnologia wearables': '/category/Wearables.png',
}

export function categoryImage(name: string) {
  const normalizedName = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

  return (
    CATEGORY_IMAGES[normalizedName] ??
    Object.entries(CATEGORY_IMAGES).find(([category]) => normalizedName.includes(category))?.[1]
  )
}

export const STORE_INFO = {
  name: 'TECHNOVA',
  whatsapp: '573001234567',
  whatsappDisplay: '+57 300 123 4567',
  email: 'hola@TECHNOVAstore.co',
  address: 'Cra. 11 #93-35, Chicó, Bogotá, Colombia',
  mapQuery: 'Carrera 11 93-35 Bogota Colombia',
}

export function openWhatsApp(message: string) {
  const url = `https://wa.me/${STORE_INFO.whatsapp}?text=${encodeURIComponent(message)}`
  window.open(url, '_blank', 'noopener,noreferrer')
}
