import { useEffect, useState } from 'react'

/**
 * Indica si el elemento referenciado es visible en el viewport. Se usa para
 * mostrar alternativas fijas (p. ej. la barra de compra del detalle) solo
 * cuando el control original ya no está a la vista.
 *
 * Devuelve `[visible, attach]`: `attach` es el ref de callback del elemento.
 * El observador se (re)crea cada vez que el elemento se monta, así funciona
 * aunque el destino aparezca después del primer render (el detalle carga
 * primero su esqueleto, donde el botón aún no existe).
 */
export const useElementVisible = <T extends Element>(): [
  visible: boolean,
  attach: (element: T | null) => void,
] => {
  const [element, setElement] = useState<T | null>(null)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    if (!element) return

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0 },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [element])

  return [visible, setElement]
}