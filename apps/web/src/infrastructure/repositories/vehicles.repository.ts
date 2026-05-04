import { getSupabaseClient } from '../supabase/client'
import type { Vehicle, VehicleFilters } from '@/domain/vehicles/vehicle.types'
import type { VehicleFormValues } from '@/features/vehicles/schemas/vehicle.schema'
import { mapDbVehicleToDomain } from './vehicles.mappers'

function db() {
  return getSupabaseClient()
}

export async function fetchVehicles(filters: VehicleFilters = {}): Promise<Vehicle[]> {
  let query = db().from('vehicles').select('*').order('name')

  if (filters.status) query = query.eq('status', filters.status)
  if (filters.type)   query = query.eq('type', filters.type)
  if (filters.minCapacity) query = query.gte('capacity', filters.minCapacity)

  const { data, error } = await query
  if (error) throw error
  return (data ?? []).map(mapDbVehicleToDomain)
}

export async function fetchVehicleById(id: string): Promise<Vehicle | null> {
  const { data, error } = await db().from('vehicles').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data ? mapDbVehicleToDomain(data) : null
}

export async function createVehicle(values: VehicleFormValues): Promise<Vehicle> {
  const { data, error } = await db()
    .from('vehicles')
    .insert({
      plate:                values.plate.toUpperCase(),
      name:                 values.name,
      type:                 values.type,
      capacity:             values.capacity,
      provider:             values.provider || null,
      external_provider_id: values.externalProviderId || null,
    })
    .select()
    .single()

  if (error) throw error
  return mapDbVehicleToDomain(data)
}

export async function updateVehicle(id: string, values: Partial<VehicleFormValues>): Promise<Vehicle> {
  const { data, error } = await db()
    .from('vehicles')
    .update({
      ...(values.plate && { plate: values.plate.toUpperCase() }),
      ...(values.name && { name: values.name }),
      ...(values.type && { type: values.type }),
      ...(values.capacity !== undefined && { capacity: values.capacity }),
      ...(values.provider !== undefined && { provider: values.provider || null }),
      ...(values.externalProviderId !== undefined && {
        external_provider_id: values.externalProviderId || null,
      }),
    })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return mapDbVehicleToDomain(data)
}

export async function deleteVehicle(id: string): Promise<void> {
  const { error } = await db().from('vehicles').delete().eq('id', id)
  if (error) throw error
}
