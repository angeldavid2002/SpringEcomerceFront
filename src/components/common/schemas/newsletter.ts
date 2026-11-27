import { z } from 'zod'

/** Esquema único para validación y tipos del boletín (demo, sin backend). */
export const newsletterSchema = z.object({
  email: z
    .string()
    .min(1, 'Introduce tu email.')
    .email('Introduce un email válido.'),
})

export type NewsletterValues = z.infer<typeof newsletterSchema>