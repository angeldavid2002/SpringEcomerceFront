import { describe, expect, it } from 'vitest'
import { isUsableImageUrl } from './product-image-url'

describe('isUsableImageUrl', () => {
  it('acepta URLs http(s) con host real', () => {
    expect(isUsableImageUrl('https://s3.example.net/products/1.jpg')).toBe(true)
    expect(isUsableImageUrl('http://localhost:5173/img.png')).toBe(true)
  })

  it('rechaza los hosts reservados de los datos sembrados', () => {
    expect(isUsableImageUrl('https://ejemplo.com/laptop-dell.jpg')).toBe(false)
    expect(isUsableImageUrl('https://example.com/x.png')).toBe(false)
  })

  it('rechaza valores vacíos o sin esquema válido', () => {
    expect(isUsableImageUrl('')).toBe(false)
    expect(isUsableImageUrl(null)).toBe(false)
    expect(isUsableImageUrl(undefined)).toBe(false)
    expect(isUsableImageUrl('no-es-una-url')).toBe(false)
  })
})