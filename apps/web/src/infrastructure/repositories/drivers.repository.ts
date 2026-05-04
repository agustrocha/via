import { getSupabaseClient } from '../supabase/client'
import type { Driver, DriverFilters } from '@/domain/drivers/driver.types'
import type { DriverFormValues } from '@/features/drivers/schemas/driver.schema'
import { mapDbDriverToDomain } from './drivers.mappers'

function db() {
  return getSupabaseClient()
}

export async function fetchDrivers(filters: DriverFilters = {}): Promise<Driver[]> {
  let query = db()
    .from('drivers')
    .select('*')
    .order('last_name')
    .order('first_name')

  if (filters.status) query = query.eq('status', filters.status)
  if (filters.search) {
    query = query.or(
      `first_name.ilike.%${filters.search}%,last_name.ilike.%${filters.search}%,phone.ilike.%${filters.search}%`,
    )
  }

  const { data, error } = await query
  if (error) throw error
  return (data ?? []).map(mapDbDriverToDomain)
}

export async function fetchDriverById(id: string): Promise<Driver | null> {
  const { data, error } = await db().from('drivers').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data ? mapDbDriverToDomain(data) : null
}

export async function createDriver(values: DriverFormValues): Promise<Driver> {
  const { data, error } = await db()
    .from('drivers')
    .insert({
      first_name: values.firstName,
      last_name:  values.lastName,
      phone:      values.phone,
      email:      values.email || null,
    })
    .select()
    .single()

  if (error) throw error
  return mapDbDriverToDomain(data)
}

export async function updateDriver(id: string, values: Partial<DriverFormValues>): Promise<Driver> {
  const { data, error } = await db()
    .from('drivers')
    .update({
      ...(values.firstName && { first_name: values.firstName }),
      ...(values.lastName && { last_name: values.lastName }),
      ...(values.phone && { phone: values.phone }),
      ...(values.email !== undefined && { email: values.email || null }),
    })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return mapDbDriverToDomain(data)
}

export async function deleteDriver(id: string): Promise<void> {
  const { error } = await db().from('drivers').delete().eq('id', id)
  if (error) throw error
}
