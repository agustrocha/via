import { z } from 'zod'
import { VEHICLE_TYPES } from '@/domain/vehicles/vehicle.types'

export const vehicleFormSchema = z.object({
  plate: z
    .string()
    .min(1, 'La matrícula es obligatoria')
    .max(20)
    .regex(/^[A-Z0-9\-]+$/i, 'Formato de matrícula no válido'),
  name: z.string().min(1, 'El nombre es obligatorio').max(100),
  type: z.enum(VEHICLE_TYPES, { required_error: 'Selecciona un tipo de vehículo' }),
  capacity: z
    .number({ invalid_type_error: 'Introduce el número de plazas' })
    .int()
    .min(1, 'Mínimo 1 plaza')
    .max(100),
  provider: z.string().max(100).optional().or(z.literal('')),
  externalProviderId: z.string().max(100).optional().or(z.literal('')),
})

export type VehicleFormValues = z.infer<typeof vehicleFormSchema>
