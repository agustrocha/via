export const SERVICE_TYPES = [
  'airport_transfer',
  'private_transfer',
  'shuttle',
  'excursion',
  'school_transport',
  'other',
] as const
export type ServiceType = (typeof SERVICE_TYPES)[number]

export const SERVICE_STATUSES = [
  'draft',
  'pending_assignment',
  'assigned',
  'driver_notified',
  'on_the_way',
  'arrived_pickup',
  'passenger_on_board',
  'completed',
  'cancelled',
  'no_show',
  'incident',
] as const
export type ServiceStatus = (typeof SERVICE_STATUSES)[number]

export const SERVICE_EVENT_TYPES = [
  'status_changed',
  'assigned',
  'unassigned',
  'driver_notified',
  'delay_reported',
  'note_added',
  'incident_created',
  'incident_resolved',
] as const
export type ServiceEventType = (typeof SERVICE_EVENT_TYPES)[number]

export type StopType = 'pickup' | 'dropoff' | 'waypoint'

export interface Service {
  id: string
  code: string
  type: ServiceType
  status: ServiceStatus
  pickupDateTime: Date
  estimatedEndDateTime: Date | null
  origin: string
  destination: string
  passengerCount: number
  flightNumber: string | null
  agencyName: string | null
  customerName: string | null
  notes: string | null
  createdAt: Date
  updatedAt: Date
  cancelledAt: Date | null
  // relaciones opcionales — presentes cuando se carga con joins
  assignment?: ServiceAssignment | null
  stops?: ServiceStop[]
  events?: ServiceEvent[]
  incidents?: ServiceIncident[]
}

export interface ServiceStop {
  id: string
  serviceId: string
  order: number
  type: StopType
  address: string
  scheduledDateTime: Date
  actualDateTime: Date | null
  passengerCount: number
  notes: string | null
}

export interface ServiceAssignment {
  id: string
  serviceId: string
  vehicleId: string
  driverId: string
  assignedAt: Date
  assignedBy: string
}

export interface ServiceEvent {
  id: string
  serviceId: string
  type: ServiceEventType
  actorType: 'operator' | 'driver' | 'system'
  actorId: string | null
  metadata: Record<string, unknown>
  createdAt: Date
}

export interface ServiceIncident {
  id: string
  serviceId: string
  type: string
  severity: string
  status: string
  description: string
  createdAt: Date
}

export interface ServiceFilters {
  date?: Date
  status?: ServiceStatus
  agencyName?: string
  driverId?: string
  vehicleId?: string
  unassignedOnly?: boolean
  search?: string
}

export interface ActivityEvent {
  id: string
  serviceId: string
  serviceCode: string | null
  type: ServiceEventType
  actorType: 'operator' | 'driver' | 'system'
  actorId: string | null
  metadata: Record<string, unknown>
  createdAt: Date
}
