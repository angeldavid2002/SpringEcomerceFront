import { describe, expect, it } from 'vitest'
import { formatMoney, formatNumber, formatDate } from './format'

describe('format', () => {
  it('devuelve — para valores vacíos', () => {
    expect(formatMoney(null)).toBe('—')
    expect(formatMoney(undefined)).toBe('—')
    expect(formatMoney('abc')).toBe('—')
    expect(formatDate(null)).toBe('—')
    expect(formatNumber(null)).toBe('—')
  })

  it('formatea valores numéricos como moneda', () => {
    expect(formatMoney(29.99)).not.toBe('—')
    expect(formatMoney(0)).toContain('0')
  })

  it('formatea fechas ISO', () => {
    expect(formatDate('2026-01-15T10:00:00')).not.toBe('—')
  })
})