import { describe, it, expect } from 'vitest'
import {
  canTransitionServiceStatus,
  getAvailableTransitions,
  isTerminalStatus,
} from '@/domain/services/service-status'

describe('canTransitionServiceStatus', () => {
  it('operador puede enviar borrador a pendiente de asignación', () => {
    expect(canTransitionServiceStatus('draft', 'pending_assignment', 'operator')).toBe(true)
  })

  it('operador no puede ir de borrador a completado directamente', () => {
    expect(canTransitionServiceStatus('draft', 'completed', 'operator')).toBe(false)
  })

  it('conductor puede cambiar a on_the_way desde assigned', () => {
    expect(canTransitionServiceStatus('assigned', 'on_the_way', 'driver')).toBe(true)
  })

  it('conductor no puede cancelar un servicio', () => {
    expect(canTransitionServiceStatus('assigned', 'cancelled', 'driver')).toBe(false)
  })

  it('admin puede re-enqueue desde incident', () => {
    expect(canTransitionServiceStatus('incident', 'pending_assignment', 'admin')).toBe(true)
  })

  it('operador no puede transicionar desde un estado terminal', () => {
    expect(canTransitionServiceStatus('completed', 'draft', 'operator')).toBe(false)
    expect(canTransitionServiceStatus('cancelled', 'draft', 'admin')).toBe(false)
  })
})

describe('getAvailableTransitions', () => {
  it('devuelve transiciones válidas para operador desde pending_assignment', () => {
    const transitions = getAvailableTransitions('pending_assignment', 'operator')
    expect(transitions).toContain('assigned')
    expect(transitions).toContain('cancelled')
    expect(transitions).not.toContain('completed')
  })

  it('devuelve array vacío para estado terminal', () => {
    expect(getAvailableTransitions('completed', 'admin')).toHaveLength(0)
  })
})

describe('isTerminalStatus', () => {
  it('marca completed, cancelled y no_show como terminales', () => {
    expect(isTerminalStatus('completed')).toBe(true)
    expect(isTerminalStatus('cancelled')).toBe(true)
    expect(isTerminalStatus('no_show')).toBe(true)
  })

  it('no marca incident como terminal', () => {
    expect(isTerminalStatus('incident')).toBe(false)
  })

  it('no marca assigned como terminal', () => {
    expect(isTerminalStatus('assigned')).toBe(false)
  })
})
