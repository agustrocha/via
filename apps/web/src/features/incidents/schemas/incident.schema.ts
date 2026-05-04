import { z } from 'zod'
import { INCIDENT_TYPES, INCIDENT_SEVERITIES } from '@/domain/incidents/incident.types'

export const incidentFormSchema = z.object({
  serviceId: z.string().uuid('ID de servicio no válido'),
  driverId: z.string().uuid().optional().or(z.literal('')),
  vehicleId: z.string().uuid().optional().or(z.literal('')),
  type: z.enum(INCIDENT_TYPES, { required_error: 'Selecciona un tipo de incidencia' }),
  severity: z.enum(INCIDENT_SEVERITIES, { required_error: 'Selecciona la severidad' }),
  description: z
    .string()
    .min(10, 'Describe la incidencia (mínimo 10 caracteres)')
    .max(2000),
})

export type IncidentFormValues = z.infer<typeof incidentFormSchema>

export const resolveIncidentSchema = z.object({
  resolution: z.string().min(5, 'Describe la resolución').max(1000),
})

export type ResolveIncidentValues = z.infer<typeof resolveIncidentSchema>
