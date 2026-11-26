import { z } from 'zod'

/** Única fuente de verdad: validación (React Hook Form + resolver) y tipos. */
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'El email es obligatorio')
    .email('El email no tiene un formato válido'),
  password: z.string().min(1, 'La contraseña es obligatoria'),
})

export type LoginForm = z.infer<typeof loginSchema>

export const registerSchema = z.object({
  name: z.string().max(255).optional().or(z.literal('')),
  lastName: z.string().max(255).optional().or(z.literal('')),
  email: z
    .string()
    .min(1, 'El email es obligatorio')
    .email('El email no tiene un formato válido')
    .max(255, 'El email no puede superar los 255 caracteres'),
  password: z
    .string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
    .max(255, 'La contraseña no puede superar los 255 caracteres'),
})

export type RegisterForm = z.infer<typeof registerSchema>

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, 'El email es obligatorio')
    .email('El email no tiene un formato válido'),
})

export type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>