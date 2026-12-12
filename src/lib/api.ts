/**
 * Cliente HTTP de la tienda. Todas las llamadas al backend de UltraTienda pasan
 * por aquí para centralizar la URL base, el manejo de errores de validación y
 * los tiempos de espera.
 */

const DEFAULT_API_URL = 'http://127.0.0.1:8000/api'

export const API_URL = (import.meta.env.VITE_API_URL ?? DEFAULT_API_URL).replace(/\/+$/, '')

/** Origen del backend, usado para resolver rutas de imágenes (/storage, /images...). */
export const API_ORIGIN = (import.meta.env.VITE_ASSET_URL ?? API_URL.replace(/\/api$/, '')).replace(
  /\/+$/,
  '',
)

export class ApiError extends Error {
  readonly status: number
  readonly errors: Record<string, string[]>

  constructor(status: number, message: string, errors: Record<string, string[]> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
  timeoutMs?: number
}

type ErrorPayload = {
  message?: string
  errors?: Record<string, string[]>
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, signal, timeoutMs = 15000 } = options

  let response: Response

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: signal ?? AbortSignal.timeout(timeoutMs),
    })
  } catch {
    throw new ApiError(
      0,
      'No se pudo conectar con el servidor. Verifica que el backend esté en marcha.',
    )
  }

  const payload = (await response.json().catch(() => null)) as (T & ErrorPayload) | null

  if (!response.ok) {
    throw new ApiError(
      response.status,
      payload?.message ?? 'No se pudo completar la solicitud.',
      payload?.errors ?? {},
    )
  }

  return payload as T
}

/** Convierte una ruta de imagen del backend en una URL utilizable por el navegador. */
export function resolveImageUrl(path: string | null | undefined): string | null {
  if (!path) return null
  if (/^https?:\/\//i.test(path)) return path

  return `${API_ORIGIN}/${path.replace(/^\/+/, '')}`
}
