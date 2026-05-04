import type { Vehicle } from './vehicle.types'

export function isVehicleAssignable(vehicle: Vehicle): boolean {
  return vehicle.status === 'available' || vehicle.status === 'assigned'
}

export function vehicleHasCapacity(vehicle: Vehicle, requiredSeats: number): boolean {
  return vehicle.capacity >= requiredSeats
}
