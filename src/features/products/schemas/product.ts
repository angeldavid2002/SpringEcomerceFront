import { z } from 'zod'

/** Número tolerante: acepta '', null, undefined y cadenas; valida rango. */
const optionalNumber = (opts: { min: number; max?: number; message: string }) =>
  z.preprocess(
    (value) => {
      if (value === '' || value === null || value === undefined) return undefined
      const n = Number(value)
      return Number.isNaN(n) ? value : n
    },
    z
      .number({ error: opts.message })
      .min(opts.min, opts.message)
      .max(opts.max ?? Number.MAX_SAFE_INTEGER, opts.message),
  )

export const productSchema = z.object({
  name: z
    .string()
    .min(1, 'El nombre es obligatorio')
    .max(255, 'El nombre no puede superar los 255 caracteres'),
  description: z
    .string()
    .max(255, 'La descripción no puede superar los 255 caracteres')
    .optional()
    .or(z.literal('')),
  price: optionalNumber({
    min: 0,
    message: 'El precio es obligatorio y no puede ser negativo',
  }),
  imageUrl: z
    .string()
    .url('Introduce una URL válida')
    .max(255, 'La URL no puede superar los 255 caracteres')
    .optional()
    .or(z.literal('')),
  categoryId: optionalNumber({ min: 1, message: 'La categoría es obligatoria' }),
  rating: optionalNumber({ min: 0, max: 5, message: 'El rating debe estar entre 0 y 5' }),
  active: z.boolean().optional(),
})

export type ProductFormValues = z.input<typeof productSchema>