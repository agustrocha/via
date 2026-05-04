import { describe, it, expect } from 'vitest'
import {
  getServiceRiskLevel,
  isServiceActive,
  isServiceEditable,
  serviceOverlapsWith,
} from '@/domain/services/service-rules'
import type { Service } from '@/domain/services/service.types'

function makeService(overrides: Partial<Service> = {}): Service {
  return {
    id: 'svc-1',
    code: 'S-001',
    type: 'airport_transfer',
    status: 'pending_assignment',
    pickupDateTime: new Date('2025-06-01T10:00:00Z'),
    estimatedEndDateTime: new Date('2025-06-01T11:00:00Z'),
    origin: 'Hotel',
    destination: 'Airport',
    passengerCount: 2,
    flightNumber: null,
    agencyName: null,
    customerName: null,
    notes: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    cancelledAt: null,
    ...overrides,
  }
}

// ── getServiceRiskLevel ──────────────────────────────────────────────────────

describe('getServiceRiskLevel', () => {
  it('retorna none para servicios completados', () => {
    const now = new Date('2025-06-01T09:00:00Z')
    expect(getServiceRiskLevel(makeService({ status: 'completed' }), now)).toBe('none')
  })

  it('retorna high para incidencias activas', () => {
    const now = new Date('2025-06-01T09:00:00Z')
    expect(getServiceRiskLevel(makeService({ status: 'incident' }), now)).toBe('high')
  })

  it('retorna high cuando quedan menos de 30 min y no está en ruta', () => {
    const pickup = new Date('2025-06-01T10:00:00Z')
    const now    = new Date('2025-06-01T09:45:00Z') // 15 min antes
    expect(
      getServiceRiskLevel(makeService({ pickupDateTime: pickup, status: 'pending_assignment' }), now),
    ).toBe('high')
  })

  it('retorna medium cuando quedan entre 30-60 min sin asignar', () => {
    const pickup = new Date('2025-06-01T10:00:00Z')
    const now    = new Date('2025-06-01T09:15:00Z') // 45 min antes
    expect(
      getServiceRiskLevel(makeService({ pickupDateTime: pickup, status: 'assigned' }), now),
    ).toBe('medium')
  })

  it('retorna none para passenger_on_board', () => {
    const now = new Date('2025-06-01T09:00:00Z')
    expect(getServiceRiskLevel(makeService({ status: 'passenger_on_board' }), now)).toBe('none')
  })
})

// ── isServiceActive ──────────────────────────────────────────────────────────

describe('isServiceActive', () => {
  it('considera active pending_assignment, assigned, on_the_way, etc.', () => {
    expect(isServiceActive(makeService({ status: 'pending_assignment' }))).toBe(true)
    expect(isServiceActive(makeService({ status: 'on_the_way' }))).toBe(true)
    expect(isServiceActive(makeService({ status: 'passenger_on_board' }))).toBe(true)
  })

  it('no considera active completed o cancelled', () => {
    expect(isServiceActive(makeService({ status: 'completed' }))).toBe(false)
    expect(isServiceActive(makeService({ status: 'cancelled' }))).toBe(false)
  })
})

// ── isServiceEditable ────────────────────────────────────────────────────────

describe('isServiceEditable', () => {
  it('draft y pending_assignment son editables', () => {
    expect(isServiceEditable(makeService({ status: 'draft' }))).toBe(true)
    expect(isServiceEditable(makeService({ status: 'pending_assignment' }))).toBe(true)
  })

  it('on_the_way no es editable', () => {
    expect(isServiceEditable(makeService({ status: 'on_the_way' }))).toBe(false)
  })
})

// ── serviceOverlapsWith ──────────────────────────────────────────────────────

describe('serviceOverlapsWith', () => {
  it('detecta solapamiento directo', () => {
    const a = { pickupDateTime: new Date('2025-06-01T10:00Z'), estimatedEndDateTime: new Date('2025-06-01T11:00Z') }
    const b = { pickupDateTime: new Date('2025-06-01T10:30Z'), estimatedEndDateTime: new Date('2025-06-01T11:30Z') }
    expect(serviceOverlapsWith(a, b)).toBe(true)
  })

  it('no detecta solapamiento cuando son consecutivos', () => {
    const a = { pickupDateTime: new Date('2025-06-01T10:00Z'), estimatedEndDateTime: new Date('2025-06-01T11:00Z') }
    const b = { pickupDateTime: new Date('2025-06-01T11:00Z'), estimatedEndDateTime: new Date('2025-06-01T12:00Z') }
    expect(serviceOverlapsWith(a, b)).toBe(false)
  })

  it('aplica buffer en minutos', () => {
    const a = { pickupDateTime: new Date('2025-06-01T10:00Z'), estimatedEndDateTime: new Date('2025-06-01T11:00Z') }
    const b = { pickupDateTime: new Date('2025-06-01T11:10Z'), estimatedEndDateTime: new Date('2025-06-01T12:00Z') }
    expect(serviceOverlapsWith(a, b, 0)).toBe(false)
    expect(serviceOverlapsWith(a, b, 15)).toBe(true) // con 15min de buffer sí solapan
  })
})
