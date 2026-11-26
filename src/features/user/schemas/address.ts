import { z } from 'zod'

export const addressSchema = z.object({
  street: z.string().min(1, 'La calle es obligatoria').max(255),
  city: z.string().min(1, 'La ciudad es obligatoria').max(255),
  state: z.string().max(255).optional().or(z.literal('')),
  zipCode: z.string().max(255).optional().or(z.literal('')),
  country: z.string().min(1, 'El país es obligatorio').max(255),
})

export type AddressForm = z.infer<typeof addressSchema>