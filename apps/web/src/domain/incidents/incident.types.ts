export const INCIDENT_TYPES = [
  'no_show',
  'accident',
  'breakdown',
  'delay',
  'complaint',
  'other',
] as const
export type IncidentType = (typeof INCIDENT_TYPES)[number]

export const INCIDENT_SEVERITIES = ['low', 'medium', 'high', 'critical'] as const
export type IncidentSeverity = (typeof INCIDENT_SEVERITIES)[number]

export const INCIDENT_STATUSES = ['open', 'in_review', 'resolved', 'closed'] as const
export type IncidentStatus = (typeof INCIDENT_STATUSES)[number]

export interface Incident {
  id: string
  serviceId: string
  driverId: string | null
  vehicleId: string | null
  type: IncidentType
  severity: IncidentSeverity
  status: IncidentStatus
  description: string
  createdAt: Date
  resolvedAt: Date | null
}

export interface IncidentFilters {
  status?: IncidentStatus
  severity?: IncidentSeverity
  serviceId?: string
  driverId?: string
}
