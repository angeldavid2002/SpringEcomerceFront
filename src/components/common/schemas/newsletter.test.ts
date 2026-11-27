import { describe, expect, it } from 'vitest'
import { newsletterSchema } from './newsletter'

describe('newsletterSchema', () => {
  it('acepta un email válido', () => {
    const result = newsletterSchema.safeParse({ email: 'hola@example.com' })
    expect(result.success).toBe(true)
  })

  it('rechaza un email con formato inválido', () => {
    const result = newsletterSchema.safeParse({ email: 'no-es-email' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('email válido')
    }
  })

  it('rechaza el email vacío pidiendo introducirlo', () => {
    const result = newsletterSchema.safeParse({ email: '' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('Introduce tu email')
    }
  })
})