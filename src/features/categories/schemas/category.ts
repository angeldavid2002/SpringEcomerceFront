import { z } from 'zod'

/** Esquema único para validación y tipos del formulario de categoría. */
export const categorySchema = z.object({
  name: z.string().min(1, 'El nombre es obligatorio').max(255),
  description: z.string().max(255).optional().or(z.literal('')),
  active: z.boolean(),
})

export type CategoryFormValues = z.infer<typeof categorySchema>