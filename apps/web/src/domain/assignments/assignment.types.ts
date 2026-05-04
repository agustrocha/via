import type { Driver } from '../drivers/driver.types'
import type { Vehicle } from '../vehicles/vehicle.types'

export interface Assignment {
  id: string
  serviceId: string
  vehicleId: string
  driverId: string
  assignedAt: Date
  assignedBy: string
  // relaciones opcionales
  vehicle?: Vehicle
  driver?: Driver
}

export interface CreateAssignmentInput {
  serviceId: string
  vehicleId: string
  driverId: string
}
