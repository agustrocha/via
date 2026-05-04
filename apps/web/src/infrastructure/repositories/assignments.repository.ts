import { getSupabaseClient } from '../supabase/client'
import type { Assignment } from '@/domain/assignments/assignment.types'
import type { AssignmentFormValues } from '@/features/assignments/schemas/assignment.schema'
import type { Database } from '../supabase/database.types'
import { mapDbDriverToDomain } from './drivers.mappers'
import { mapDbVehicleToDomain } from './vehicles.mappers'

type DbAssignment = Database['public']['Tables']['assignments']['Row']

function mapDbAssignmentToDomain(row: DbAssignment): Assignment {
  return {
    id:         row.id,
    serviceId:  row.service_id,
    vehicleId:  row.vehicle_id,
    driverId:   row.driver_id,
    assignedAt: new Date(row.assigned_at),
    assignedBy: row.assigned_by,
  }
}

function db() {
  return getSupabaseClient()
}

export async function fetchAssignmentByServiceId(serviceId: string): Promise<Assignment | null> {
  const { data, error } = await db()
    .from('assignments')
    .select('*, vehicle:vehicles(*), driver:drivers(*)')
    .eq('service_id', serviceId)
    .maybeSingle()

  if (error) throw error
  if (!data) return null

  const assignment = mapDbAssignmentToDomain(data)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if ((data as any).vehicle) assignment.vehicle = mapDbVehicleToDomain((data as any).vehicle)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if ((data as any).driver)  assignment.driver  = mapDbDriverToDomain((data as any).driver)
  return assignment
}

export async function fetchAssignmentsForConflictCheck(
  vehicleId: string,
  driverId: string,
): Promise<Assignment[]> {
  const { data, error } = await db()
    .from('assignments')
    .select('*')
    .or(`vehicle_id.eq.${vehicleId},driver_id.eq.${driverId}`)

  if (error) throw error
  return (data ?? []).map(mapDbAssignmentToDomain)
}

export async function createAssignment(
  values: AssignmentFormValues,
  assignedBy: string,
): Promise<Assignment> {
  // Upsert: si ya existe una asignación para el servicio, la reemplaza
  const { data, error } = await db()
    .from('assignments')
    .upsert(
      {
        service_id:  values.serviceId,
        vehicle_id:  values.vehicleId,
        driver_id:   values.driverId,
        assigned_by: assignedBy,
        assigned_at: new Date().toISOString(),
      },
      { onConflict: 'service_id' },
    )
    .select()
    .single()

  if (error) throw error
  return mapDbAssignmentToDomain(data)
}

export async function deleteAssignment(serviceId: string): Promise<void> {
  const { error } = await db().from('assignments').delete().eq('service_id', serviceId)
  if (error) throw error
}
