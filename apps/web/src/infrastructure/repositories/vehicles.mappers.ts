import type { Database } from '../supabase/database.types'
import type { Vehicle, VehicleStatus, VehicleType } from '@/domain/vehicles/vehicle.types'

type DbVehicle = Database['public']['Tables']['vehicles']['Row']

export function mapDbVehicleToDomain(row: DbVehicle): Vehicle {
  return {
    id:                 row.id,
    plate:              row.plate,
    name:               row.name,
    type:               row.type as VehicleType,
    capacity:           row.capacity,
    status:             row.status as VehicleStatus,
    provider:           row.provider,
    externalProviderId: row.external_provider_id,
    createdAt:          new Date(row.created_at),
    updatedAt:          new Date(row.updated_at),
  }
}
