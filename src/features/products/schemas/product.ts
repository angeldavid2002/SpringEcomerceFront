import { z } from 'zod'

interface NumberFieldOptions {
  min: number
  max?: number
  /** Mensaje único para tipo, rango y valor inválido. */
  message: string
  /** `true` permite el campo vacío (se omite al enviar). */
  optional?: boolean
}

/** Campo numérico tolerante: acepta '', null y cadenas; valida el rango. */
const numberField = ({ min, max, message, optional = false }: NumberFieldOptions) => {
  const schema = z
    .number({ error: message })
    .min(min, message)
    .max(max ?? Number.MAX_SAFE_INTEGER, message)

  return z.preprocess((value) => {
    if (value === '' || value === null || value === undefined) return undefined
    const parsed = Number(value)
    return Number.isNaN(parsed) ? value : parsed
  }, optional ? schema.optional() : schema)
}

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
  price: numberField({
    min: 0,
    message: 'El precio es obligatorio y no puede ser negativo',
  }),
  imageUrl: z
    .string()
    .url('Introduce una URL válida')
    .max(255, 'La URL no puede superar los 255 caracteres')
    .optional()
    .or(z.literal('')),
  categoryId: numberField({ min: 1, message: 'La categoría es obligatoria' }),
  rating: numberField({
    min: 0,
    max: 5,
    message: 'El rating debe estar entre 0 y 5',
    optional: true,
  }),
  active: z.boolean().optional(),
})

export type ProductFormValues = z.input<typeof productSchema>