import { z } from 'zod'

export const profileSchema = z.object({
  name: z.string().max(255).optional().or(z.literal('')),
  lastName: z.string().max(255).optional().or(z.literal('')),
  email: z
    .string()
    .min(1, 'El email es obligatorio')
    .email('El email no tiene un formato válido')
    .max(255),
})

export type ProfileForm = z.infer<typeof profileSchema>