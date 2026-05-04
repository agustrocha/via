import { z } from 'zod'

export const assignmentFormSchema = z.object({
  serviceId: z.string().uuid('ID de servicio no válido'),
  vehicleId: z.string().uuid('Selecciona un vehículo'),
  driverId: z.string().uuid('Selecciona un conductor'),
})

export type AssignmentFormValues = z.infer<typeof assignmentFormSchema>
