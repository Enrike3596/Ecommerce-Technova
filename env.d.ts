/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL base de la API de tienda. Ej: http://127.0.0.1:8000/api */
  readonly VITE_API_URL?: string
  /** Origen del backend para resolver imágenes. Ej: http://127.0.0.1:8000 */
  readonly VITE_ASSET_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
