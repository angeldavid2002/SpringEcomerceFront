import { describe, expect, it } from 'vitest'
import { applyFilters, readFilters } from './catalog-filters'

describe('catalog-filters', () => {
  it('mapea cada filtro al parámetro de URL que lee el catálogo', () => {
    const params = applyFilters(new URLSearchParams(), {
      search: 'laptop',
      categoryId: 250,
      minRating: 4,
      minPrice: 10,
      maxPrice: 999,
    })

    expect(params.get('q')).toBe('laptop')
    expect(params.get('category')).toBe('250')
    expect(params.get('rating')).toBe('4')
    expect(params.get('minPrice')).toBe('10')
    expect(params.get('maxPrice')).toBe('999')
  })

  it('lee los mismos nombres que escribe (round-trip)', () => {
    const written = applyFilters(new URLSearchParams(), {
      search: 'zapatillas',
      categoryId: 12,
      minRating: 3,
      page: 0,
    })

    const read = readFilters(written)

    expect(read).toMatchObject({
      search: 'zapatillas',
      categoryId: 12,
      minRating: 3,
      page: 0,
      limit: 20,
      minPrice: null,
      maxPrice: null,
    })
  })

  it('elimina el parámetro al limpiar un filtro', () => {
    const current = applyFilters(new URLSearchParams(), { categoryId: 5 })

    expect(applyFilters(current, { categoryId: null }).get('category')).toBeNull()
  })

  it('vuelve a la primera página cuando cambia un filtro', () => {
    const current = applyFilters(new URLSearchParams(), { minRating: 4 })
    current.set('page', '7')

    const next = applyFilters(current, { search: 'mouse' })

    expect(next.get('page')).toBeNull()
    expect(next.get('q')).toBe('mouse')
    expect(next.get('rating')).toBe('4')
  })

  it('conserva la página cuando el parche es de paginación', () => {
    const current = applyFilters(new URLSearchParams(), { search: 'mouse' })

    const next = applyFilters(current, { page: 3 })

    expect(next.get('page')).toBe('3')
    expect(next.get('q')).toBe('mouse')
  })

  it('ignora valores vacíos y nulos', () => {
    const params = applyFilters(new URLSearchParams(), {
      search: '',
      categoryId: null,
      minRating: undefined,
    })

    expect([...params.keys()]).toEqual([])
  })
})