/**
 * Hosts reservados para documentación (RFC 2606). El backend siembra algunos
 * productos con `imageUrl` apuntando a `ejemplo.com` / `example.com`: no son
 * fotos reales, así que cargarlas solo provoca 404s.
 */
const PLACEHOLDER_HOSTS = ['ejemplo.com', 'example.com']

/**
 * ¿La URL apunta a una imagen que se puede intentar cargar? Descarta valores
 * vacíos, texto sin esquema válido y los hosts de demostración reservados.
 * Compartido por `ProductImage` (catálogo, detalle, carrito) y por el hero
 * de la home, para que ni el grid ni el carrusel pidan esas URLs.
 */
export const isUsableImageUrl = (src: string | null | undefined): src is string => {
  if (!src) return false
  try {
    const host = new URL(src).hostname.toLowerCase()
    return !PLACEHOLDER_HOSTS.includes(host)
  } catch {
    return false
  }
}