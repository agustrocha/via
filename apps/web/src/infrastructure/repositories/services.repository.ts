import { getSupabaseClient } from '../supabase/client'
import type { Service, ServiceFilters, ServiceEvent, ActivityEvent } from '@/domain/services/service.types'
import type { ServiceFormValues } from '@/features/services/schemas/service.schema'
import type { Json, Database } from '../supabase/database.types'
import {
  mapDbServiceToDomain,
  mapDbStopToDomain,
  mapDbEventToDomain,
  mapDbAssignmentToDomain,
} from './services.mappers'
import dayjs from 'dayjs'

function db() {
  return getSupabaseClient()
}

export async function fetchServices(filters: ServiceFilters = {}): Promise<Service[]> {
  let query = db()
    .from('services')
    .select('*, assignments(*)')
    .order('pickup_datetime', { ascending: true })

  if (filters.date) {
    const start = dayjs(filters.date).startOf('day').toISOString()
    const end   = dayjs(filters.date).endOf('day').toISOString()
    query = query.gte('pickup_datetime', start).lte('pickup_datetime', end)
  }
  if (filters.status) {
    query = query.eq('status', filters.status)
  }
  if (filters.agencyName) {
    query = query.ilike('agency_name', `%${filters.agencyName}%`)
  }
  if (filters.unassignedOnly) {
    query = query.eq('status', 'pending_assignment')
  }
  if (filters.search) {
    query = query.or(
      `code.ilike.%${filters.search}%,origin.ilike.%${filters.search}%,destination.ilike.%${filters.search}%,agency_name.ilike.%${filters.search}%,customer_name.ilike.%${filters.search}%`,
    )
  }

  const { data, error } = await query
  if (error) throw error
  return (data ?? []).map((row) => {
    const svc = mapDbServiceToDomain(row)
    const asgn = (row as typeof row & { assignments?: unknown }).assignments
    if (asgn && typeof asgn === 'object' && !Array.isArray(asgn)) {
      svc.assignment = mapDbAssignmentToDomain(asgn as Parameters<typeof mapDbAssignmentToDomain>[0])
    }
    return svc
  })
}

export async function fetchServiceById(id: string): Promise<Service | null> {
  const { data, error } = await db()
    .from('services')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    if (error.code === 'PGRST116') return null
    throw error
  }
  if (!data) return null

  const service = mapDbServiceToDomain(data)

  // Cargar relaciones
  const [stopsResult, eventsResult, assignmentResult] = await Promise.all([
    db().from('service_stops').select('*').eq('service_id', id).order('"order"'),
    db().from('service_events').select('*').eq('service_id', id).order('created_at', { ascending: false }),
    db().from('assignments').select('*').eq('service_id', id).maybeSingle(),
  ])

  service.stops     = (stopsResult.data ?? []).map(mapDbStopToDomain)
  service.events    = (eventsResult.data ?? []).map(mapDbEventToDomain)
  service.assignment = assignmentResult.data
    ? mapDbAssignmentToDomain(assignmentResult.data)
    : null

  return service
}

export async function createService(values: ServiceFormValues): Promise<Service> {
  const { data, error } = await db()
    .from('services')
    .insert({
      type:                   values.type,
      status:                 'draft',
      pickup_datetime:        values.pickupDateTime,
      estimated_end_datetime: values.estimatedEndDateTime || null,
      origin:                 values.origin,
      destination:            values.destination,
      passenger_count:        values.passengerCount,
      flight_number:          values.flightNumber || null,
      agency_name:            values.agencyName || null,
      customer_name:          values.customerName || null,
      notes:                  values.notes || null,
    })
    .select()
    .single()

  if (error) throw error
  return mapDbServiceToDomain(data)
}

export async function updateService(
  id: string,
  values: Partial<ServiceFormValues>,
): Promise<Service> {
  const { data, error } = await db()
    .from('services')
    .update({
      ...(values.type && { type: values.type }),
      ...(values.pickupDateTime && { pickup_datetime: values.pickupDateTime }),
      ...(values.estimatedEndDateTime !== undefined && {
        estimated_end_datetime: values.estimatedEndDateTime || null,
      }),
      ...(values.origin && { origin: values.origin }),
      ...(values.destination && { destination: values.destination }),
      ...(values.passengerCount !== undefined && { passenger_count: values.passengerCount }),
      ...(values.flightNumber !== undefined && { flight_number: values.flightNumber || null }),
      ...(values.agencyName !== undefined && { agency_name: values.agencyName || null }),
      ...(values.customerName !== undefined && { customer_name: values.customerName || null }),
      ...(values.notes !== undefined && { notes: values.notes || null }),
    })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return mapDbServiceToDomain(data)
}

export async function updateServiceStatus(
  id: string,
  status: string,
  actorId: string,
  actorType: 'operator' | 'driver' | 'system' = 'operator',
): Promise<void> {
  const { error: svcError } = await db()
    .from('services')
    .update({ status: status as Database['public']['Enums']['service_status'] })
    .eq('id', id)

  if (svcError) throw svcError

  await db().from('service_events').insert({
    service_id: id,
    type:       'status_changed',
    actor_type: actorType,
    actor_id:   actorId,
    metadata:   { status },
  })
}

export async function cancelService(id: string, actorId: string): Promise<void> {
  const { error } = await db()
    .from('services')
    .update({ status: 'cancelled', cancelled_at: new Date().toISOString() })
    .eq('id', id)

  if (error) throw error

  await db().from('service_events').insert({
    service_id: id,
    type:       'status_changed',
    actor_type: 'operator',
    actor_id:   actorId,
    metadata:   { status: 'cancelled' },
  })
}

export async function fetchRecentActivity(date: Date): Promise<ActivityEvent[]> {
  const start = dayjs(date).startOf('day').toISOString()
  const { data, error } = await db()
    .from('service_events')
    .select('*, services:service_id(code)')
    .gte('created_at', start)
    .order('created_at', { ascending: false })
    .limit(20)

  if (error) throw error

  return (data ?? []).map((row) => ({
    id:          row.id,
    serviceId:   row.service_id,
    serviceCode: (row.services as { code?: string } | null)?.code ?? null,
    type:        row.type as ActivityEvent['type'],
    actorType:   row.actor_type as ActivityEvent['actorType'],
    actorId:     row.actor_id,
    metadata:    (row.metadata as Record<string, unknown>) ?? {},
    createdAt:   new Date(row.created_at),
  }))
}

export async function addServiceEvent(
  serviceId: string,
  event: Omit<ServiceEvent, 'id' | 'serviceId' | 'createdAt'>,
): Promise<void> {
  const { error } = await db().from('service_events').insert({
    service_id: serviceId,
    type:       event.type,
    actor_type: event.actorType,
    actor_id:   event.actorId ?? null,
    metadata:   event.metadata as Json,
  })
  if (error) throw error
}
