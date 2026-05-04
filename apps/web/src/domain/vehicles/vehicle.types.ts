export const VEHICLE_TYPES = ['sedan', 'van', 'minibus', 'bus', 'other'] as const
export type VehicleType = (typeof VEHICLE_TYPES)[number]

export const VEHICLE_STATUSES = [
  'available',
  'unavailable',
  'maintenance',
  'assigned',
] as const
export type VehicleStatus = (typeof VEHICLE_STATUSES)[number]

export interface Vehicle {
  id: string
  plate: string
  name: string
  type: VehicleType
  capacity: number
  status: VehicleStatus
  provider: string | null
  externalProviderId: string | null
  createdAt: Date
  updatedAt: Date
}

export interface VehicleFilters {
  status?: VehicleStatus
  type?: VehicleType
  availableForDateTime?: Date
  minCapacity?: number
}
