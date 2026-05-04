import { getSupabaseClient } from '../supabase/client'
import type { Incident, IncidentFilters, IncidentStatus } from '@/domain/incidents/incident.types'
import type { IncidentFormValues } from '@/features/incidents/schemas/incident.schema'
import type { Database } from '../supabase/database.types'

type DbIncident = Database['public']['Tables']['incidents']['Row']

function mapDbIncidentToDomain(row: DbIncident): Incident {
  return {
    id:          row.id,
    serviceId:   row.service_id,
    driverId:    row.driver_id,
    vehicleId:   row.vehicle_id,
    type:        row.type,
    severity:    row.severity,
    status:      row.status,
    description: row.description,
    createdAt:   new Date(row.created_at),
    resolvedAt:  row.resolved_at ? new Date(row.resolved_at) : null,
  }
}

function db() {
  return getSupabaseClient()
}

export async function fetchIncidents(filters: IncidentFilters = {}): Promise<Incident[]> {
  let query = db().from('incidents').select('*').order('created_at', { ascending: false })

  if (filters.status)    query = query.eq('status', filters.status)
  if (filters.severity)  query = query.eq('severity', filters.severity)
  if (filters.serviceId) query = query.eq('service_id', filters.serviceId)
  if (filters.driverId)  query = query.eq('driver_id', filters.driverId)

  const { data, error } = await query
  if (error) throw error
  return (data ?? []).map(mapDbIncidentToDomain)
}

export async function fetchIncidentById(id: string): Promise<Incident | null> {
  const { data, error } = await db().from('incidents').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data ? mapDbIncidentToDomain(data) : null
}

export async function createIncident(values: IncidentFormValues): Promise<Incident> {
  const { data, error } = await db()
    .from('incidents')
    .insert({
      service_id:  values.serviceId,
      driver_id:   values.driverId || null,
      vehicle_id:  values.vehicleId || null,
      type:        values.type,
      severity:    values.severity,
      description: values.description,
    })
    .select()
    .single()

  if (error) throw error
  return mapDbIncidentToDomain(data)
}

export async function resolveIncident(id: string): Promise<Incident> {
  const { data, error } = await db()
    .from('incidents')
    .update({ status: 'resolved' as IncidentStatus, resolved_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return mapDbIncidentToDomain(data)
}

export async function updateIncidentStatus(
  id: string,
  status: IncidentStatus,
): Promise<Incident> {
  const patch: Database['public']['Tables']['incidents']['Update'] = { status }
  if (status === 'resolved') patch.resolved_at = new Date().toISOString()

  const { data, error } = await db()
    .from('incidents')
    .update(patch)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return mapDbIncidentToDomain(data)
}
