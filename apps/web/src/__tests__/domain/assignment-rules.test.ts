import { describe, it, expect } from 'vitest'
import {
  canAssignVehicleToService,
  canAssignDriverToService,
  detectAssignmentConflicts,
} from '@/domain/assignments/assignment-rules'
import type { Service } from '@/domain/services/service.types'
import type { Vehicle } from '@/domain/vehicles/vehicle.types'
import type { Driver } from '@/domain/drivers/driver.types'
import type { Assignment } from '@/domain/assignments/assignment.types'

// ── Fixtures ─────────────────────────────────────────────────────────────────

function makeService(overrides: Partial<Service> = {}): Service {
  return {
    id: 'svc-1',
    code: 'S-001',
    type: 'airport_transfer',
    status: 'pending_assignment',
    pickupDateTime: new Date('2025-06-01T10:00:00Z'),
    estimatedEndDateTime: new Date('2025-06-01T11:00:00Z'),
    origin: 'Hotel Riu',
    destination: 'PMI Airport',
    passengerCount: 3,
    flightNumber: null,
    agencyName: 'Tropikana',
    customerName: null,
    notes: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    cancelledAt: null,
    ...overrides,
  }
}

function makeVehicle(overrides: Partial<Vehicle> = {}): Vehicle {
  return {
    id: 'v-1',
    plate: '1234-ABC',
    name: 'Mercedes V-Class',
    type: 'van',
    capacity: 7,
    status: 'available',
    provider: null,
    externalProviderId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  }
}

function makeDriver(overrides: Partial<Driver> = {}): Driver {
  return {
    id: 'd-1',
    firstName: 'Marta',
    lastName: 'Aguilar',
    phone: '+34 612 000 000',
    email: null,
    status: 'available',
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  }
}

function makeAssignment(overrides: Partial<Assignment> = {}): Assignment {
  return {
    id: 'a-1',
    serviceId: 'svc-2',
    vehicleId: 'v-1',
    driverId: 'd-1',
    assignedAt: new Date(),
    assignedBy: 'user-1',
    ...overrides,
  }
}

// ── canAssignVehicleToService ────────────────────────────────────────────────

describe('canAssignVehicleToService', () => {
  it('retorna null cuando todo está OK', () => {
    expect(canAssignVehicleToService(makeService(), makeVehicle())).toBeNull()
  })

  it('detecta servicio en estado terminal', () => {
    const conflict = canAssignVehicleToService(
      makeService({ status: 'completed' }),
      makeVehicle(),
    )
    expect(conflict?.type).toBe('service_terminal')
  })

  it('detecta vehículo en mantenimiento', () => {
    const conflict = canAssignVehicleToService(
      makeService(),
      makeVehicle({ status: 'maintenance' }),
    )
    expect(conflict?.type).toBe('vehicle_unavailable')
  })

  it('detecta capacidad insuficiente', () => {
    const conflict = canAssignVehicleToService(
      makeService({ passengerCount: 10 }),
      makeVehicle({ capacity: 7 }),
    )
    expect(conflict?.type).toBe('vehicle_capacity')
    if (conflict?.type === 'vehicle_capacity') {
      expect(conflict.required).toBe(10)
      expect(conflict.available).toBe(7)
    }
  })

  it('acepta vehículo en estado assigned (re-asignación)', () => {
    expect(
      canAssignVehicleToService(makeService(), makeVehicle({ status: 'assigned' })),
    ).toBeNull()
  })
})

// ── canAssignDriverToService ─────────────────────────────────────────────────

describe('canAssignDriverToService', () => {
  it('retorna null cuando conductor está disponible', () => {
    expect(canAssignDriverToService(makeService(), makeDriver())).toBeNull()
  })

  it('detecta conductor inactivo', () => {
    const conflict = canAssignDriverToService(
      makeService(),
      makeDriver({ status: 'inactive' }),
    )
    expect(conflict?.type).toBe('driver_unavailable')
  })

  it('detecta conductor no disponible', () => {
    const conflict = canAssignDriverToService(
      makeService(),
      makeDriver({ status: 'unavailable' }),
    )
    expect(conflict?.type).toBe('driver_unavailable')
  })
})

// ── detectAssignmentConflicts ────────────────────────────────────────────────

describe('detectAssignmentConflicts', () => {
  it('no retorna conflictos cuando no hay solapamiento', () => {
    const targetService = makeService({
      pickupDateTime: new Date('2025-06-01T10:00:00Z'),
      estimatedEndDateTime: new Date('2025-06-01T11:00:00Z'),
    })
    const existingService = makeService({
      id: 'svc-2',
      pickupDateTime: new Date('2025-06-01T12:00:00Z'),
      estimatedEndDateTime: new Date('2025-06-01T13:00:00Z'),
    })
    const conflicts = detectAssignmentConflicts(
      targetService,
      makeDriver(),
      makeVehicle(),
      [{ service: existingService, assignment: makeAssignment() }],
    )
    expect(conflicts).toHaveLength(0)
  })

  it('detecta solapamiento de conductor', () => {
    const targetService = makeService({
      pickupDateTime: new Date('2025-06-01T10:00:00Z'),
      estimatedEndDateTime: new Date('2025-06-01T11:30:00Z'),
    })
    const existingService = makeService({
      id: 'svc-2',
      pickupDateTime: new Date('2025-06-01T11:00:00Z'),
      estimatedEndDateTime: new Date('2025-06-01T12:00:00Z'),
    })
    const conflicts = detectAssignmentConflicts(
      targetService,
      makeDriver({ id: 'd-1' }),
      makeVehicle({ id: 'v-99' }), // vehículo diferente
      [{ service: existingService, assignment: makeAssignment({ driverId: 'd-1', vehicleId: 'v-2' }) }],
    )
    const driverConflict = conflicts.find((c) => c.type === 'driver_overlap')
    expect(driverConflict).toBeDefined()
  })

  it('detecta solapamiento de vehículo', () => {
    const targetService = makeService({
      pickupDateTime: new Date('2025-06-01T10:00:00Z'),
      estimatedEndDateTime: new Date('2025-06-01T11:30:00Z'),
    })
    const existingService = makeService({
      id: 'svc-2',
      pickupDateTime: new Date('2025-06-01T11:00:00Z'),
      estimatedEndDateTime: new Date('2025-06-01T12:00:00Z'),
    })
    const conflicts = detectAssignmentConflicts(
      targetService,
      makeDriver({ id: 'd-99' }), // conductor diferente
      makeVehicle({ id: 'v-1' }),
      [{ service: existingService, assignment: makeAssignment({ vehicleId: 'v-1', driverId: 'd-2' }) }],
    )
    const vehicleConflict = conflicts.find((c) => c.type === 'vehicle_overlap')
    expect(vehicleConflict).toBeDefined()
  })

  it('no reporta conflicto contra el mismo servicio (re-asignación)', () => {
    const service = makeService({ id: 'svc-1' })
    const conflicts = detectAssignmentConflicts(
      service,
      makeDriver(),
      makeVehicle(),
      [{ service, assignment: makeAssignment({ serviceId: 'svc-1' }) }],
    )
    expect(conflicts.filter((c) => c.type === 'vehicle_overlap' || c.type === 'driver_overlap')).toHaveLength(0)
  })
})
