# Manual del Frontend — Storefront TECHNOVA

## 1. Introducción

Este manual describe el funcionamiento interno del storefront **Ecommerce-Pagina**, la
aplicación Vue 3 que consume la API pública de **UltraTienda**. Está dirigido a
desarrolladores que necesiten mantener, extender o desplegar el proyecto.

El storefront es una landing de una sola página con catálogo real, carrito persistente y
checkout conectado al backend. La API es la fuente de verdad de productos, precios,
disponibilidad y totales del pedido.

### Alcance

- Consumo de catálogo y categorías desde `GET /api/store/*`.
- Creación de pedidos desde `POST /api/store/orders`.
- Carrito local persistente y cálculo orientativo de envío/total en el cliente.
- Checkout alternativo por WhatsApp (no reemplaza el registro del pedido).
- Tema claro/oscuro, diseño responsive y accesibilidad básica.

### Fuera de alcance

- Autenticación de clientes, historial de pedidos y pagos en línea.
- Administración de catálogo (se hace en el panel Laravel).
- Etiquetas/colecciones y precios comparativos: la API actual no los expone.

---

## 2. Tecnologías

| Tecnología                 | Uso                                         |
| -------------------------- | ------------------------------------------- |
| Vue 3.5 (`<script setup>`) | Componentes y reactividad                   |
| TypeScript ~6.0            | Tipado estricto de modelos y API            |
| Vite 8                     | Servidor de desarrollo y build              |
| Pinia 4                    | Estado global (catálogo, carrito, UI, tema) |
| Vue Router 5               | Ruta única `/` (preparado para crecer)      |
| Tailwind CSS 4             | Estilos utility-first y tokens de tema      |
| Lucide Vue                 | Iconografía                                 |
| oxlint + ESLint + Prettier | Calidad y formato                           |

### Requisitos

- Node.js `^22.18.0` o `>= 24.12.0`
- pnpm
- Backend Laravel en ejecución

---

## 3. Instalación y ejecución

```sh
pnpm install
Copy-Item .env.example .env      # Windows
# cp .env.example .env           # macOS / Linux
pnpm dev
```

El servidor de desarrollo se abre en `http://localhost:5173`.

En otra terminal, dentro de `ultra-tienda`:

```sh
php artisan serve                # http://127.0.0.1:8000
```

> El storefront no usa proxy de Vite: llama a la API por URL absoluta. Por eso el backend
> debe permitir el origen del frontend mediante CORS (`FRONTEND_URL`).

### Comandos

| Comando           | Efecto                                     |
| ----------------- | ------------------------------------------ |
| `pnpm dev`        | Vite con HMR                               |
| `pnpm build`      | `vue-tsc --build` + `vite build` → `dist/` |
| `pnpm preview`    | Sirve `dist/` localmente                   |
| `pnpm type-check` | Verificación de tipos                      |
| `pnpm lint`       | oxlint + ESLint con `--fix`                |
| `pnpm format`     | Prettier sobre `src/`                      |

---

## 4. Configuración del entorno

Vite expone solo variables con prefijo `VITE_`. Se leen en `src/lib/api.ts`.

| Variable         | Obligatoria | Por defecto                       | Descripción                                 |
| ---------------- | ----------- | --------------------------------- | ------------------------------------------- |
| `VITE_API_URL`   | No          | `http://127.0.0.1:8000/api`       | Base de la API; se eliminan las `/` finales |
| `VITE_ASSET_URL` | No          | origen derivado de `VITE_API_URL` | Base para imágenes del backend              |

Ejemplo:

```dotenv
VITE_API_URL=http://127.0.0.1:8000/api
VITE_ASSET_URL=http://127.0.0.1:8000
```

En producción, `VITE_API_URL` debe ser la URL pública del backend (por ejemplo
`https://api.mitienda.com/api`) y `VITE_ASSET_URL` su origen
(`https://api.mitienda.com`). Como son variables de build, hay que recompilar al cambiarlas.

Los tipos de estas variables están declarados en `env.d.ts`.

---

## 5. Arquitectura

### 5.1 Capas

```
Vista (views / components)
        │  lee estado y dispara acciones
        ▼
Stores Pinia (catalog / cart / ui / theme)
        │  llaman a servicios
        ▼
Services (catalog / orders)
        │  usan el cliente HTTP y mapean respuestas
        ▼
lib/api.ts → fetch → API Laravel /api/store/*
```

| Capa            | Responsabilidad              | Archivos                                    |
| --------------- | ---------------------------- | ------------------------------------------- |
| Vista           | Composición y presentación   | `views/HomeView.vue`, `components/**`       |
| Estado          | Estado compartido y acciones | `stores/*.ts`                               |
| Servicios       | Contratos de API y mapeo     | `services/catalog.ts`, `services/orders.ts` |
| Infraestructura | HTTP, errores, formato       | `lib/api.ts`, `lib/format.ts`               |
| Tipos           | Modelos internos y DTOs      | `types/store.ts`, `types/api.ts`            |

La regla es que los componentes **no llaman a `fetch` directamente**. Toda comunicación
pasa por `services`, y el estado de carga/error vive en los stores.

### 5.2 Estructura de carpetas

```
src/
├── assets/main.css          tokens CSS, Tailwind, animaciones
├── components/
│   ├── store/               secciones y piezas de la tienda
│   ├── ui/                  StoreSheet, StoreDialog, PriceRangeSlider
│   └── icons/               iconos de marca
├── lib/
│   ├── api.ts               cliente HTTP, ApiError, imágenes
│   ├── format.ts            moneda, datos de tienda, WhatsApp
│   └── utils.ts             cn()
├── router/index.ts          ruta `/`
├── services/
│   ├── catalog.ts           productos y categorías
│   └── orders.ts            creación de pedidos
├── stores/
│   ├── catalog.ts           catálogo remoto
│   ├── cart.ts              carrito persistente y totales
│   ├── ui.ts                carrito, búsqueda, categoría
│   └── theme.ts             claro/oscuro
├── types/
│   ├── api.ts               respuestas crudas
│   └── store.ts             modelos internos
├── views/HomeView.vue       composición
├── App.vue                  RouterView
└── main.ts                  bootstrap, Pinia, router, tema y carrito
```

---

## 6. Cliente HTTP (`src/lib/api.ts`)

### 6.1 Configuración

```ts
export const API_URL = (import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api').replace(
  /\/+$/,
  '',
)

export const API_ORIGIN = (import.meta.env.VITE_ASSET_URL ?? API_URL.replace(/\/api$/, '')).replace(
  /\/+$/,
  '',
)
```

`API_ORIGIN` se usa para convertir rutas relativas de imágenes (`storage/...`, `images/...`)
en URLs absolutas.

### 6.2 `apiRequest<T>`

```ts
const data = await apiRequest<PaginatedResponse<ApiProduct>>('/store/products?per_page=50')
```

Características:

- Método, cuerpo, `AbortSignal` y timeout configurables (15 s por defecto).
- Envía `Accept: application/json` y `Content-Type` solo cuando hay cuerpo.
- Usa `AbortSignal.timeout(15000)` si no se pasa señal.
- Lanza `ApiError` si falla la red, el timeout o la respuesta no es `2xx`.

### 6.3 `ApiError`

```ts
class ApiError extends Error {
  status: number
  errors: Record<string, string[]>
}
```

- `status = 0` indica fallo de conexión/timeout, con mensaje genérico.
- En errores `422`, `errors` contiene el mapa de validación del backend y el checkout lo
  usa para mostrar mensajes por campo.
- Si el cuerpo no es JSON, se usa un mensaje genérico.

### 6.4 Resolución de imágenes

```ts
resolveImageUrl('http://cdn/x.jpg') // se devuelve igual
resolveImageUrl('storage/products/x.jpg') // API_ORIGIN + '/storage/...'
resolveImageUrl(null) // null
```

`services/catalog.ts` aplica `PLACEHOLDER_IMAGE` (`/FAVICON.png`) cuando el
producto no tiene imagen.

---

## 7. Contrato de la API consumida

### 7.1 Categorías — `GET /api/store/categories`

```json
{
  "data": [{ "id": 1, "name": "Electrónica", "description": "...", "products_count": 1 }]
}
```

Solo incluye categorías activas; `products_count` cuenta productos activos.

### 7.2 Productos — `GET /api/store/products`

Parámetros soportados por el backend: `search`, `category_id`, `min_price`, `max_price`,
`sort` (`recent`, `price_asc`, `price_desc`, `name`) y `per_page` (1–50).

```json
{
  "data": [
    {
      "id": 1,
      "name": "Audífonos Bluetooth",
      "description": "Cancelación activa de ruido",
      "price": 250000,
      "currency": "COP",
      "image": null,
      "available_for_sale": true,
      "category": { "id": 1, "name": "Electrónica" },
      "created_at": "2026-10-01T09:00:00+00:00"
    }
  ],
  "meta": { "current_page": 1, "last_page": 1, "per_page": 50, "total": 5 }
}
```

El storefront solicita `per_page=50` y aplica búsqueda, categoría, precio y orden en el
cliente. Si el catálogo crece por encima de ese límite, conviene mover los filtros a la API
y paginar.

### 7.3 Pedido — `POST /api/store/orders`

```json
{
  "customer_name": "Laura Pérez",
  "customer_email": "laura@example.com",
  "customer_phone": "3001112222",
  "customer_address": "Calle 10 # 25-30",
  "payment_method": "efectivo",
  "items": [{ "product_id": 1, "quantity": 2 }]
}
```

Respuesta `201`:

```json
{
  "message": "Pedido creado correctamente.",
  "data": {
    "id": 12,
    "status": "pending",
    "payment_status": "pending",
    "subtotal": 500000,
    "shipping_cost": 0,
    "total": 500000,
    "items": [
      {
        "product_id": 1,
        "name": "Audífonos",
        "quantity": 2,
        "unit_price": 250000,
        "line_total": 500000
      }
    ]
  }
}
```

Reglas relevantes:

- `payment_method`: `efectivo`, `transferencia`, `contraentrega`.
- `quantity`: 1–20; no se repiten productos.
- Producto inexistente, inactivo, de categoría inactiva o sin stock → `422`.
- El servidor **ignora** totales enviados por el cliente y los recalcula.
- Límite: 20 pedidos por minuto por IP (`throttle:20,1`).

---

## 8. Mapeo de datos (`services`)

### 8.1 `services/catalog.ts`

| Función           | Entrada       | Salida             |
| ----------------- | ------------- | ------------------ |
| `toProduct`       | `ApiProduct`  | `Product` interno  |
| `toCategory`      | `ApiCategory` | `Category` interna |
| `fetchProducts`   | —             | `Product[]`        |
| `fetchCategories` | —             | `Category[]`       |

Transformaciones destacadas:

- `id` numérico → `string` (clave estable para el carrito).
- `name` → `title`; se genera `handle` con `slugify` (sin acentos).
- `category.name` → `productType`; sin categoría → `General`.
- `tags: []` y `compareAtPrice: null` porque la API no los expone.
- `image` absoluta o placeholder.
- `price.amount` se fuerza a número y `currency` viene del backend.

### 8.2 `services/orders.ts`

`createOrder(input)` convierte el modelo interno al payload plano del backend:

- `customer.*` → `customer_name`, `customer_email`, `customer_phone`, `customer_address`.
- `items[{ productId, quantity }]` → `items[{ product_id, quantity }]`.
- La respuesta se mapea a `OrderConfirmation` (camelCase, importes numéricos).

---

## 9. Estado global (Pinia)

### 9.1 `stores/catalog.ts`

Estado: `products`, `categories`, `loading`, `loaded`, `error`, `isEmpty`.

```ts
const catalog = useCatalogStore()
await catalog.load() // carga inicial (evita duplicados)
await catalog.load(true) // recarga forzada (botón Reintentar)
```

- `load()` no hace nada si ya está cargando o si `loaded` es `true`.
- Productos y categorías se piden en paralelo con `Promise.all`.
- Ante error, guarda el mensaje de `ApiError` o uno genérico.
- `HomeView` lo invoca en `onMounted`.

### 9.2 `stores/cart.ts`

Persistencia: `localStorage['TECHNOVA-cart-v2']` mediante un `watch` profundo.

Constantes compartidas con la UI:

| Constante       | Valor  | Uso                                 |
| --------------- | ------ | ----------------------------------- |
| `MAX_QTY`       | 20     | Tope por línea                      |
| `FREE_SHIPPING` | 500000 | Umbral de envío gratis              |
| `SHIPPING_COST` | 15000  | Costo cuando no aplica envío gratis |

Estado y getters:

- `lines`: `CartLine[]` (`id`, `product`, `quantity`).
- `totalQuantity`: suma de cantidades.
- `subtotal`: suma de `precio × cantidad`.
- `currency`: moneda de la primera línea o `COP`.
- `shippingCost`: `0` si está vacío o supera el umbral; si no, `15000`.
- `total`: `subtotal + shippingCost`.
- `remainingForFreeShipping` y `freeShippingProgress` para la barra del carrito.

Acciones: `load`, `addItem`, `updateItem`, `removeItem`, `clear`, `checkout`.

`checkout()` abre WhatsApp con el detalle y los totales; es una alternativa al checkout
registrado en el backend, no lo sustituye.

> Los importes del carrito son orientativos para la UI. La verdad final es la respuesta de
> `POST /api/store/orders`.

### 9.3 `stores/ui.ts`

- `cartOpen`: controla el drawer del carrito.
- `search` y `category`: filtros activos del catálogo.
- `openCart`, `closeCart`, `focusCatalog(category?)` (scroll a `#tienda`).
- `hasActiveFilters`: indica si hay búsqueda o categoría distinta de `Todos`.

### 9.4 `stores/theme.ts`

- Clave `localStorage['TECHNOVA-theme']`.
- `init()` aplica la preferencia guardada o `prefers-color-scheme`.
- `toggle()` alterna la clase `dark` en `<html>` y persiste el valor.

---

## 10. Flujos principales

### 10.1 Carga inicial del catálogo

```
main.ts
  └── useThemeStore().init()
  └── useCartStore().load()          restaura el carrito
HomeView (onMounted)
  └── catalog.load()
        ├── fetchProducts()  → GET /api/store/products?per_page=50
        └── fetchCategories()→ GET /api/store/categories
              └── stores/catalog.ts actualiza products/categories
ProductCatalog
  ├── loading → skeletons
  ├── error   → mensaje + botón Reintentar (load(true))
  └── datos   → filtros, orden y tarjetas
```

### 10.2 Agregar al carrito

```
ProductCard / QuickViewDialog
  └── if (!product.availableForSale) return
  └── cart.addItem(product, qty)
        ├── si existe la línea, suma hasta MAX_QTY
        └── si no, crea la línea
  └── ui.openCart()
        └── CartSheet muestra líneas, subtotal, envío y total
```

### 10.3 Checkout registrado

```
CartSheet "Finalizar compra"
  └── cierra el drawer y abre CheckoutDialog
CheckoutDialog.submit()
  ├── createOrder({ customer, paymentMethod, items })
  │     └── POST /api/store/orders
  ├── 201 → order = OrderConfirmation; cart.clear()
  │     └── vista de éxito con número, subtotal, envío y total del servidor
  └── ApiError
        ├── errors por campo → mensajes bajo cada input
        └── error general     → alerta superior
```

### 10.4 Checkout por WhatsApp

`CheckoutDialog` ofrece "Prefiero pedir por WhatsApp", que llama a `cart.checkout()` y abre
`wa.me` con el detalle y los totales calculados localmente. El pedido **no** queda
registrado en el backend por esta vía.

---

## 11. Componentes

### 11.1 Secciones (`components/store/`)

| Componente            | Función                                                                                |
| --------------------- | -------------------------------------------------------------------------------------- |
| `SiteHeader.vue`      | Navegación, búsqueda, acceso al carrito, tema                                          |
| `HeroCarousel.vue`    | Carrusel principal; al elegir categoría valida que exista en el catálogo y hace scroll |
| `BenefitsStrip.vue`   | Beneficios de compra                                                                   |
| `CategoryGrid.vue`    | Categorías cargadas desde la API con imágenes locales independientes de los productos  |
| `ProductCatalog.vue`  | Filtros, orden, skeletons, error y grilla de productos                                 |
| `CatalogFilters.vue`  | Categoría, colecciones (solo si hay etiquetas), rango de precio y reset                |
| `ProductCard.vue`     | Tarjeta con favorito, vista rápida y agregar al carrito                                |
| `QuickViewDialog.vue` | Detalle rápido con cantidad y validación de stock                                      |
| `CartSheet.vue`       | Drawer del carrito, totales y punto de entrada al checkout                             |
| `CheckoutDialog.vue`  | Formulario, validación, envío y confirmación del pedido                                |
| `AboutSection.vue`    | Información de la marca                                                                |
| `SiteFooter.vue`      | Enlaces, contacto y mapa                                                               |
| `WhatsAppButton.vue`  | Botón flotante de contacto                                                             |

### 11.2 UI reutilizable (`components/ui/`)

| Componente             | Función                                                |
| ---------------------- | ------------------------------------------------------ |
| `StoreSheet.vue`       | Drawer lateral con overlay, Escape y bloqueo de scroll |
| `StoreDialog.vue`      | Diálogo modal accesible                                |
| `PriceRangeSlider.vue` | Rango de precio de doble control                       |

### 11.3 `ProductCatalog` en detalle

Props: `products`, `loading`, `error`. Emite `retry`.

- Calcula límites de precio y tamaño de paso (10.000 para COP, 1 para otras monedas).
- Mantiene `range`, `tags`, `sort`, `quickView`, `favorites` y `filtersOpen`.
- Recalcula el rango cuando cambia la lista de productos (por ejemplo al reintentar).
- Oculta filtros de colección cuando ningún producto tiene etiquetas.
- Muestra skeletons, estado de error con reintento y estado vacío.

### 11.4 `CheckoutDialog` en detalle

- Props: `open`; emite `update:open`.
- Campos: nombre, correo, teléfono, dirección y método de pago.
- `novalidate` + validación del servidor para mensajes consistentes.
- `fieldErrors` mapea `ApiError.errors` a cada campo (`customer_name`, etc.).
- Deshabilita el botón mientras envía o si el carrito está vacío.
- Al abrir, limpia el pedido anterior, errores y validaciones.

---

## 12. Estilos y tema

- Tailwind CSS 4 se integra con `@tailwindcss/vite` (sin `tailwind.config`).
- `src/assets/main.css` define tokens (`--background`, `--foreground`, `--primary`,
  `--muted`, etc.), variantes `.dark`, animaciones y utilidades.
- El tema se aplica con la clase `dark` en `<html>` y `color-scheme`.
- `formatMoney` usa `Intl.NumberFormat('es-CO')`; COP sin decimales, otras monedas con 2.
- Se usan utilidades como `tabular-nums`, `font-display` y `animate-pulse` para precios,
  títulos y skeletons.

### Accesibilidad

- Botones con `aria-label` cuando el texto no es visible.
- Diálogos y drawers con `role`, `aria-modal`, cierre con Escape y foco gestionado.
- Mensajes de error de formulario con `role="alert"` y `aria-invalid`.
- Estados de carga anunciados con `aria-live`.
- Imágenes con `alt` (nombre del producto o texto del placeholder).

---

## 13. Manejo de errores y estados

| Situación               | Dónde se detecta                    | Presentación                                                                     |
| ----------------------- | ----------------------------------- | -------------------------------------------------------------------------------- |
| Backend caído / timeout | `apiRequest` (`ApiError`, status 0) | Catálogo: mensaje + Reintentar. Checkout: alerta                                 |
| `422` de validación     | `CheckoutDialog`                    | Mensaje bajo cada campo                                                          |
| Producto sin stock      | Backend y UI                        | Botón deshabilitado; error `items.*.product_id` si cambia entre cargar y comprar |
| Catálogo vacío          | `catalog.isEmpty`                   | Grilla vacía / filtros sin resultados                                            |
| Imagen ausente          | `toProduct`                         | `placeholder.svg`                                                                |
| Error inesperado        | `catch` genérico                    | Mensaje genérico en español                                                      |

El cliente no reintenta automáticamente: el usuario decide con el botón "Reintentar".

---

## 14. Build y despliegue

```sh
pnpm build
```

Genera `dist/` con HTML, CSS y JS con hash. Es un sitio estático: se puede servir con
Nginx, Apache, Netlify, Vercel o cualquier CDN.

Consideraciones:

1. Configura `VITE_API_URL` y `VITE_ASSET_URL` **antes** de compilar.
2. El backend debe incluir el origen del sitio en `FRONTEND_URL`.
3. Si el storefront usa rutas del router, configura el fallback a `index.html`.
4. Verifica que el backend tenga `php artisan storage:link` si sirve imágenes locales.
5. El sitio requiere HTTPS si el backend también lo usa (evita contenido mixto).

### Variables en producción

```dotenv
VITE_API_URL=https://api.mitienda.com/api
VITE_ASSET_URL=https://api.mitienda.com
```

---

## 15. Solución de problemas

| Síntoma                               | Causa                             | Solución                                                            |
| ------------------------------------- | --------------------------------- | ------------------------------------------------------------------- |
| `No se pudo conectar con el servidor` | Backend detenido o URL errónea    | `php artisan serve`; revisa `VITE_API_URL`                          |
| Error de CORS                         | Origen no listado                 | Añade el origen exacto a `FRONTEND_URL`; `php artisan config:clear` |
| Imágenes rotas                        | `VITE_ASSET_URL` o `storage:link` | Corrige la variable; ejecuta `php artisan storage:link`             |
| Catálogo vacío                        | Sin productos/categorías activos  | Actívalos desde el panel Laravel                                    |
| `.env` sin efecto                     | Vite lo lee al iniciar            | Reinicia `pnpm dev` o recompila                                     |
| Error de tipos tras cambiar modelos   | `types/store.ts` desalineado      | Ajusta `services/*` y ejecuta `pnpm type-check`                     |
| El carrito conserva datos viejos      | `localStorage`                    | Borra `TECHNOVA-cart-v2` o usa `cart.clear()`                       |

---

## 16. Calidad y verificación

Antes de integrar cambios:

```sh
pnpm type-check
pnpm lint
pnpm build
```

Criterios de aceptación de la integración:

- El catálogo muestra los productos activos del backend.
- Los filtros y el orden funcionan sobre los datos remotos.
- Un producto sin stock no se puede agregar.
- El checkout crea un pedido en el backend y muestra el total calculado por el servidor.
- Un `422` se refleja en los campos correspondientes.
- La UI responde en móvil y escritorio, en tema claro y oscuro.

---

## 17. Guía de extensión

### Agregar un campo del backend

1. Añadirlo a `ApiProduct` en `types/api.ts`.
2. Mapearlo en `toProduct` (`services/catalog.ts`) y, si aplica, en `types/store.ts`.
3. Consumirlo en los componentes.

### Agregar un filtro del catálogo

1. Enviar el parámetro desde `fetchProducts` o filtrar en `ProductCatalog`.
2. Si el backend ya lo soporta (`search`, `category_id`, `min_price`, `max_price`,
   `sort`), pásalo en la query y evita duplicar lógica.
3. Refleja el estado en `stores/ui.ts` si debe compartirse con el header.

### Usar paginación del servidor

1. Guardar `meta` en `stores/catalog.ts`.
2. Exponer `page` y una acción `loadPage(n)`.
3. Cambiar los filtros de cliente por parámetros de `GET /api/store/products`.

### Registrar clientes o pagos

La API pública actual no autentica clientes ni procesa pagos. Para añadirlo:

1. Define el contrato en el backend (endpoint, token, estados).
2. Añade el servicio y los tipos correspondientes.
3. Extiende `CheckoutDialog` con los nuevos pasos.
4. Mantén los totales calculados en el servidor.

---

## 18. Referencias

- Backend: `../Laravel/ultra-tienda`
- README del backend: `../Laravel/README.md`
- Manual del sistema: `../Laravel/SYSTEM_MANUAL_ROOT.md`
- API pública: `routes/api.php`, `app/Http/Controllers/Api/Storefront/`
- Pruebas del backend: `tests/Feature/StorefrontApiTest.php`

---

_Manual actualizado el 3 de noviembre de 2026._
_Proyecto: Ecommerce-Pagina — Storefront TECHNOVA (Vue 3 + Vite + Tailwind CSS 4)._
