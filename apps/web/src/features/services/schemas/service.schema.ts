import { z } from 'zod'
import { SERVICE_TYPES } from '@/domain/services/service.types'

export const serviceFormSchema = z
  .object({
    type: z.enum(SERVICE_TYPES, { required_error: 'Selecciona un tipo de servicio' }),
    pickupDateTime: z.string().min(1, 'La fecha y hora de recogida son obligatorias'),
    estimatedEndDateTime: z.string().optional(),
    origin: z.string().min(1, 'El origen es obligatorio').max(300),
    destination: z.string().min(1, 'El destino es obligatorio').max(300),
    passengerCount: z
      .number({ invalid_type_error: 'Introduce un número de pasajeros' })
      .int()
      .min(1, 'Mínimo 1 pasajero')
      .max(200),
    flightNumber: z.string().max(20).optional().or(z.literal('')),
    agencyName: z.string().max(150).optional().or(z.literal('')),
    customerName: z.string().max(150).optional().or(z.literal('')),
    notes:    z.string().max(1000).optional().or(z.literal('')),
    driverId:  z.string().optional().or(z.literal('')),
    vehicleId: z.string().optional().or(z.literal('')),
  })
  .refine(
    (data) => {
      if (!data.estimatedEndDateTime) return true
      return data.estimatedEndDateTime > data.pickupDateTime
    },
    {
      message: 'La hora de fin estimada debe ser posterior a la recogida',
      path: ['estimatedEndDateTime'],
    },
  )

export type ServiceFormValues = z.infer<typeof serviceFormSchema>

export const serviceStopSchema = z.object({
  order: z.number().int().min(0),
  type: z.enum(['pickup', 'dropoff', 'waypoint']),
  address: z.string().min(1, 'La dirección es obligatoria'),
  scheduledDateTime: z.string().min(1, 'La fecha es obligatoria'),
  passengerCount: z.number().int().min(0).default(0),
  notes: z.string().max(500).optional().or(z.literal('')),
})

export type ServiceStopFormValues = z.infer<typeof serviceStopSchema>
