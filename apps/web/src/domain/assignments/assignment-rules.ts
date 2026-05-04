import type { Assignment } from './assignment.types'
import type { Driver } from '../drivers/driver.types'
import type { Vehicle } from '../vehicles/vehicle.types'
import type { Service } from '../services/service.types'
import { serviceOverlapsWith } from '../services/service-rules'

export type AssignmentConflict =
  | { type: 'service_terminal';   serviceStatus: string }
  | { type: 'vehicle_unavailable'; vehicleId: string; vehicleStatus: string }
  | { type: 'vehicle_capacity';   required: number; available: number }
  | { type: 'driver_unavailable'; driverId: string; driverStatus: string }
  | { type: 'vehicle_overlap';    conflictingServiceId: string }
  | { type: 'driver_overlap';     conflictingServiceId: string }

const TERMINAL_STATUSES = new Set(['completed', 'cancelled', 'no_show'])
const ASSIGNABLE_VEHICLE_STATUSES = new Set(['available', 'assigned'])
const ASSIGNABLE_DRIVER_STATUSES  = new Set(['available', 'on_service'])

export function canAssignVehicleToService(
  service: Service,
  vehicle: Vehicle,
): AssignmentConflict | null {
  if (TERMINAL_STATUSES.has(service.status)) {
    return { type: 'service_terminal', serviceStatus: service.status }
  }
  if (!ASSIGNABLE_VEHICLE_STATUSES.has(vehicle.status)) {
    return { type: 'vehicle_unavailable', vehicleId: vehicle.id, vehicleStatus: vehicle.status }
  }
  if (vehicle.capacity < service.passengerCount) {
    return { type: 'vehicle_capacity', required: service.passengerCount, available: vehicle.capacity }
  }
  return null
}

export function canAssignDriverToService(
  service: Service,
  driver: Driver,
): AssignmentConflict | null {
  if (TERMINAL_STATUSES.has(service.status)) {
    return { type: 'service_terminal', serviceStatus: service.status }
  }
  if (!ASSIGNABLE_DRIVER_STATUSES.has(driver.status)) {
    return { type: 'driver_unavailable', driverId: driver.id, driverStatus: driver.status }
  }
  return null
}

export interface ExistingAssignmentContext {
  service: Service
  assignment: Assignment
}

export function detectAssignmentConflicts(
  targetService: Service,
  driver: Driver,
  vehicle: Vehicle,
  existingContexts: ExistingAssignmentContext[],
): AssignmentConflict[] {
  const conflicts: AssignmentConflict[] = []

  const vehicleConflict = canAssignVehicleToService(targetService, vehicle)
  if (vehicleConflict) conflicts.push(vehicleConflict)

  const driverConflict = canAssignDriverToService(targetService, driver)
  if (driverConflict) conflicts.push(driverConflict)

  // Excluir el servicio actual (re-asignación sobre el mismo)
  const otherContexts = existingContexts.filter(
    (c) => c.service.id !== targetService.id,
  )

  for (const { service: existingService, assignment } of otherContexts) {
    const overlaps = serviceOverlapsWith(targetService, existingService)
    if (!overlaps) continue

    if (assignment.vehicleId === vehicle.id) {
      conflicts.push({ type: 'vehicle_overlap', conflictingServiceId: existingService.id })
    }
    if (assignment.driverId === driver.id) {
      conflicts.push({ type: 'driver_overlap', conflictingServiceId: existingService.id })
    }
  }

  return conflicts
}

export function formatConflict(conflict: AssignmentConflict): string {
  switch (conflict.type) {
    case 'service_terminal':
      return `El servicio está en estado "${conflict.serviceStatus}" y no se puede asignar.`
    case 'vehicle_unavailable':
      return `El vehículo no está disponible (estado: ${conflict.vehicleStatus}).`
    case 'vehicle_capacity':
      return `El vehículo tiene ${conflict.available} plazas pero el servicio requiere ${conflict.required}.`
    case 'driver_unavailable':
      return `El conductor no está disponible (estado: ${conflict.driverStatus}).`
    case 'vehicle_overlap':
      return `El vehículo ya tiene el servicio ${conflict.conflictingServiceId} en ese horario.`
    case 'driver_overlap':
      return `El conductor ya tiene el servicio ${conflict.conflictingServiceId} en ese horario.`
  }
}
