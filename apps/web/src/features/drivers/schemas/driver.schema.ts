import { z } from 'zod'

export const driverFormSchema = z.object({
  firstName: z.string().min(1, 'El nombre es obligatorio').max(80),
  lastName: z.string().min(1, 'Los apellidos son obligatorios').max(80),
  phone: z
    .string()
    .min(1, 'El teléfono es obligatorio')
    .regex(/^\+?[\d\s\-()]{7,20}$/, 'Teléfono no válido'),
  email: z.string().email('Email no válido').optional().or(z.literal('')),
})

export type DriverFormValues = z.infer<typeof driverFormSchema>
