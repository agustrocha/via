import type { Database } from '../supabase/database.types'
import type {
  Service,
  ServiceStop,
  ServiceEvent,
  ServiceAssignment,
  ServiceStatus,
  ServiceType,
  ServiceEventType,
  StopType,
} from '@/domain/services/service.types'

type DbService      = Database['public']['Tables']['services']['Row']
type DbServiceStop  = Database['public']['Tables']['service_stops']['Row']
type DbServiceEvent = Database['public']['Tables']['service_events']['Row']
type DbAssignment   = Database['public']['Tables']['assignments']['Row']

export function mapDbServiceToDomain(row: DbService): Service {
  return {
    id:                    row.id,
    code:                  row.code,
    type:                  row.type as ServiceType,
    status:                row.status as ServiceStatus,
    pickupDateTime:        new Date(row.pickup_datetime),
    estimatedEndDateTime:  row.estimated_end_datetime ? new Date(row.estimated_end_datetime) : null,
    origin:                row.origin,
    destination:           row.destination,
    passengerCount:        row.passenger_count,
    flightNumber:          row.flight_number,
    agencyName:            row.agency_name,
    customerName:          row.customer_name,
    notes:                 row.notes,
    createdAt:             new Date(row.created_at),
    updatedAt:             new Date(row.updated_at),
    cancelledAt:           row.cancelled_at ? new Date(row.cancelled_at) : null,
  }
}

export function mapDbStopToDomain(row: DbServiceStop): ServiceStop {
  return {
    id:                row.id,
    serviceId:         row.service_id,
    order:             row.order,
    type:              row.type as StopType,
    address:           row.address,
    scheduledDateTime: new Date(row.scheduled_datetime),
    actualDateTime:    row.actual_datetime ? new Date(row.actual_datetime) : null,
    passengerCount:    row.passenger_count,
    notes:             row.notes,
  }
}

export function mapDbEventToDomain(row: DbServiceEvent): ServiceEvent {
  return {
    id:        row.id,
    serviceId: row.service_id,
    type:      row.type as ServiceEventType,
    actorType: row.actor_type,
    actorId:   row.actor_id,
    metadata:  (row.metadata as Record<string, unknown>) ?? {},
    createdAt: new Date(row.created_at),
  }
}

export function mapDbAssignmentToDomain(row: DbAssignment): ServiceAssignment {
  return {
    id:         row.id,
    serviceId:  row.service_id,
    vehicleId:  row.vehicle_id,
    driverId:   row.driver_id,
    assignedAt: new Date(row.assigned_at),
    assignedBy: row.assigned_by,
  }
}
