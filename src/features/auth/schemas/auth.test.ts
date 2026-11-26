import { describe, expect, it } from 'vitest'
import { loginSchema, registerSchema } from './auth'

describe('auth schemas', () => {
  it('acepta un login válido', () => {
    const result = loginSchema.safeParse({ email: 'user@test.com', password: 'secret' })
    expect(result.success).toBe(true)
  })

  it('rechaza email inválido y contraseña vacía', () => {
    expect(loginSchema.safeParse({ email: 'no-es-email', password: 'x' }).success).toBe(false)
    expect(loginSchema.safeParse({ email: 'a@a.com', password: '' }).success).toBe(false)
  })

  it('exige contraseña de al menos 6 caracteres en registro', () => {
    expect(registerSchema.safeParse({ email: 'a@a.com', password: '123' }).success).toBe(false)
    expect(registerSchema.safeParse({ email: 'a@a.com', password: '123456' }).success).toBe(true)
  })

  it('permite nombre y apellido opcionales', () => {
    expect(registerSchema.safeParse({ email: 'a@a.com', password: '123456' }).success).toBe(true)
  })
})