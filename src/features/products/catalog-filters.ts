import type { ProductFilters } from './types'

/**
 * Mapa entre los campos del estado de filtros y los parámetros de la URL.
 * Es la única fuente de verdad de los nombres: leer y escribir la URL por
 * separado fue el origen del bug donde categoría, rating y búsqueda no
 * funcionaban desde el catálogo (se escribía `search`/`categoryId`/`minRating`
 * pero se leía `q`/`category`/`rating`).
 */
export const FILTER_PARAM = {
  search: 'q',
  categoryId: 'category',
  minPrice: 'minPrice',
  maxPrice: 'maxPrice',
  minRating: 'rating',
} as const

export const PAGE_PARAM = 'page'

type FilterKey = keyof typeof FILTER_PARAM

/** Convierte un parámetro de la URL a número, o `null` si no es válido. */
export const numParam = (value: string | null): number | null =>
  value !== null && value !== '' && !Number.isNaN(Number(value)) ? Number(value) : null

/** Lee el estado de filtros desde los `searchParams` de la ruta. */
export const readFilters = (params: URLSearchParams): ProductFilters => ({
  search: params.get(FILTER_PARAM.search) ?? '',
  categoryId: numParam(params.get(FILTER_PARAM.categoryId)),
  minPrice: numParam(params.get(FILTER_PARAM.minPrice)),
  maxPrice: numParam(params.get(FILTER_PARAM.maxPrice)),
  minRating: numParam(params.get(FILTER_PARAM.minRating)),
  page: numParam(params.get(PAGE_PARAM)) ?? 0,
  limit: 20,
})

/** Aplica un parche de filtros sobre los `searchParams` actuales. */
export const applyFilters = (
  params: URLSearchParams,
  patch: Partial<Omit<ProductFilters, 'limit'>>,
): URLSearchParams => {
  const next = new URLSearchParams(params)

  for (const [key, value] of Object.entries(patch)) {
    const param =
      key === PAGE_PARAM ? PAGE_PARAM : FILTER_PARAM[key as FilterKey]
    if (!param) continue

    if (value === null || value === undefined || value === '') next.delete(param)
    else next.set(param, String(value))
  }

  // Cambiar cualquier filtro vuelve a la primera página.
  if (!(PAGE_PARAM in patch)) next.delete(PAGE_PARAM)

  return next
}