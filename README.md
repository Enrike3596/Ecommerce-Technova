# Ecommerce-Pagina — Storefront TECHNOVA

Storefront de **UltraTienda** construido con **Vue 3 + TypeScript + Vite + Tailwind CSS 4**.
Consume la API pública del backend Laravel (`/api/store/*`) para mostrar el catálogo real y
registrar pedidos. La interfaz es la adaptación del diseño original de
`creacion-de-sitio-ecommerce`, ahora con datos y checkout conectados al servidor.

> Documentación detallada de arquitectura, flujos y componentes:
> [MANUAL_FRONTEND.md](./MANUAL_FRONTEND.md).

## Características

- Landing de una sola página: hero con carrusel, beneficios, categorías, catálogo,
  sección "Nosotros", footer con mapa y botón flotante de WhatsApp.
- Catálogo cargado desde el backend con búsqueda, filtro por categoría, rango de precio
  y orden. Precios en pesos colombianos (COP).
- Catálogo paginado: muestra 15 productos por página y activa la navegación desde
  16 productos, con páginas numeradas y controles anterior/siguiente.
- Estados de carga (skeletons), error con reintento y catálogo vacío.
- Vista rápida de producto y carrito lateral con cantidades, subtotal, envío y total.
- Carrito persistente en `localStorage` (Pinia) con límite de 20 unidades por producto.
- Checkout contra `POST /api/store/orders`: el backend recalcula precios, envío y total.
- Alternativa de pedido por WhatsApp desde el mismo diálogo de checkout.
- Footer con redes sociales, mapa de ubicación y estilos diferenciados para el estado
  hover, incluido el degradado cian y rosa de TikTok.
- Modo claro / oscuro con preferencia guardada.
- Diseño responsive y accesible (roles, etiquetas ARIA, foco visible, teclado).

## Requisitos

- Node.js `^22.18.0` o `>= 24.12.0` (según `package.json`)
- pnpm
- Backend `ultra-tienda` en marcha (Laravel, por defecto `http://127.0.0.1:8000`)

## Puesta en marcha

```sh
# 1. Instalar dependencias
pnpm install

# 2. Configurar la conexión con el backend
cp .env.example .env      # en Windows: Copy-Item .env.example .env

# 3. Levantar el backend (en otra terminal, dentro de ultra-tienda)
php artisan serve

# 4. Levantar el storefront
pnpm dev                  # http://localhost:5173
```

## Variables de entorno

| Variable         | Por defecto                       | Descripción                                                          |
| ---------------- | --------------------------------- | -------------------------------------------------------------------- |
| `VITE_API_URL`   | `http://127.0.0.1:8000/api`       | URL base de la API de tienda                                         |
| `VITE_ASSET_URL` | origen derivado de `VITE_API_URL` | Origen del backend para resolver imágenes (`/storage`, `/images`...) |

Archivo `.env.example`:

```dotenv
VITE_API_URL=http://127.0.0.1:8000/api
VITE_ASSET_URL=http://127.0.0.1:8000
```

El backend debe autorizar el origen del storefront mediante `FRONTEND_URL` (CORS). Si
cambias el puerto del frontend, actualiza ambos lados.

## Scripts

| Comando           | Descripción                                             |
| ----------------- | ------------------------------------------------------- |
| `pnpm dev`        | Servidor de desarrollo con HMR                          |
| `pnpm build`      | Type-check (`vue-tsc`) + build de producción en `dist/` |
| `pnpm preview`    | Previsualiza el build de producción                     |
| `pnpm type-check` | Solo verificación de tipos                              |
| `pnpm lint`       | oxlint + ESLint con autocorrección                      |
| `pnpm format`     | Prettier sobre `src/`                                   |

## Estructura

```
src/
  assets/main.css          tokens de tema, Tailwind y animaciones
  components/store/        secciones y piezas de la tienda
  components/ui/           sheet, diálogo y slider reutilizables
  components/icons/        iconos de marca (WhatsApp, redes)
  lib/api.ts               cliente HTTP, ApiError y resolución de imágenes
  lib/format.ts            formato de moneda, datos de la tienda y WhatsApp
  services/catalog.ts      llamadas y mapeo de productos/categorías
  services/orders.ts       creación de pedidos
  stores/catalog.ts        catálogo (productos, categorías, carga, error)
  stores/cart.ts           carrito persistente y totales
  stores/ui.ts             carrito abierto, búsqueda y categoría activa
  stores/theme.ts          modo claro/oscuro
  types/api.ts             respuestas crudas de la API
  types/store.ts           modelos internos del storefront
  views/HomeView.vue       composición de la página
```

## Conexión con el backend

| Acción            | Endpoint                              |
| ----------------- | ------------------------------------- |
| Cargar catálogo   | `GET /api/store/products?per_page=50` |
| Cargar categorías | `GET /api/store/categories`           |
| Crear pedido      | `POST /api/store/orders`              |

- El catálogo se carga en `onMounted` mediante `useCatalogStore().load()`.
- `services/*` traduce la respuesta de la API a los modelos de `types/store.ts`.
- `ProductCatalog.vue` conserva el filtro y orden actuales y divide los resultados en
  páginas de 15 productos. Los cambios de búsqueda, categoría, precio o orden vuelven
  automáticamente a la primera página.
- El backend devuelve importes definitivos; el frontend nunca envía totales.
- Si un producto no tiene imagen se usa `public/FAVICON.png`.
- Los productos sin stock (`available_for_sale = false`) no se pueden agregar al carrito.

## Solución de problemas

| Síntoma                               | Causa probable                                     | Solución                                                                      |
| ------------------------------------- | -------------------------------------------------- | ----------------------------------------------------------------------------- |
| "No se pudo conectar con el servidor" | Backend detenido o URL incorrecta                  | Ejecuta `php artisan serve` y revisa `VITE_API_URL`                           |
| Error de CORS en la consola           | Origen no autorizado                               | Agrega el origen exacto a `FRONTEND_URL` y ejecuta `php artisan config:clear` |
| Las imágenes no cargan                | `VITE_ASSET_URL` incorrecto o falta `storage:link` | Revisa la variable y ejecuta `php artisan storage:link`                       |
| El catálogo aparece vacío             | No hay productos activos en categorías activas     | Revisa el panel administrativo del backend                                    |
| Cambios de `.env` sin efecto          | Vite solo lee el entorno al iniciar                | Reinicia `pnpm dev`                                                           |

## Enlaces

- Backend: `../Laravel/ultra-tienda` → API pública `/api/store/*`
- Documentación del backend: `../Laravel/README.md` y `../Laravel/SYSTEM_MANUAL_ROOT.md`
