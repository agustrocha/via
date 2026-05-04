import type { Tone, UserRole } from '@/shared/types/common.types'
import type { ServiceStatus } from './service.types'

export interface StatusConfig {
  label: string
  tone: Tone
  terminal: boolean
}

export const SERVICE_STATUS_CONFIG: Record<ServiceStatus, StatusConfig> = {
  draft:              { label: 'Borrador',          tone: 'neutral', terminal: false },
  pending_assignment: { label: 'Sin asignar',       tone: 'violet',  terminal: false },
  assigned:           { label: 'Asignado',          tone: 'info',    terminal: false },
  driver_notified:    { label: 'Conductor avisado', tone: 'info',    terminal: false },
  on_the_way:         { label: 'En ruta',           tone: 'info',    terminal: false },
  arrived_pickup:     { label: 'En recogida',       tone: 'warn',    terminal: false },
  passenger_on_board: { label: 'En curso',          tone: 'ok',      terminal: false },
  completed:          { label: 'Completado',        tone: 'neutral', terminal: true  },
  cancelled:          { label: 'Cancelado',         tone: 'neutral', terminal: true  },
  no_show:            { label: 'No-show',           tone: 'crit',    terminal: true  },
  incident:           { label: 'Incidencia',        tone: 'crit',    terminal: false },
}

// Transiciones válidas: fromStatus → role → toStatuses[]
const VALID_TRANSITIONS: Partial<
  Record<ServiceStatus, Partial<Record<UserRole, ServiceStatus[]>>>
> = {
  draft: {
    admin:    ['pending_assignment', 'cancelled'],
    operator: ['pending_assignment', 'cancelled'],
  },
  pending_assignment: {
    admin:    ['assigned', 'cancelled'],
    operator: ['assigned', 'cancelled'],
  },
  assigned: {
    admin:    ['driver_notified', 'pending_assignment', 'cancelled'],
    operator: ['driver_notified', 'pending_assignment', 'cancelled'],
    driver:   ['on_the_way'],
  },
  driver_notified: {
    admin:    ['pending_assignment', 'cancelled'],
    operator: ['pending_assignment', 'cancelled'],
    driver:   ['on_the_way'],
  },
  on_the_way: {
    admin:    ['incident'],
    operator: ['incident'],
    driver:   ['arrived_pickup', 'incident'],
  },
  arrived_pickup: {
    driver:   ['passenger_on_board', 'no_show'],
    operator: ['no_show', 'incident'],
    admin:    ['no_show', 'incident'],
  },
  passenger_on_board: {
    driver:   ['completed', 'incident'],
    operator: ['incident'],
    admin:    ['incident'],
  },
  // Los estados terminales (completed, cancelled, no_show) no tienen transiciones.
  // incident puede ser re-encolado por admin/operator.
  incident: {
    admin:    ['pending_assignment', 'cancelled'],
    operator: ['pending_assignment'],
  },
}

export function canTransitionServiceStatus(
  from: ServiceStatus,
  to: ServiceStatus,
  actorRole: UserRole,
): boolean {
  const allowed = VALID_TRANSITIONS[from]?.[actorRole] ?? []
  return allowed.includes(to)
}

export function getAvailableTransitions(
  from: ServiceStatus,
  actorRole: UserRole,
): ServiceStatus[] {
  return VALID_TRANSITIONS[from]?.[actorRole] ?? []
}

export function isTerminalStatus(status: ServiceStatus): boolean {
  return SERVICE_STATUS_CONFIG[status].terminal
}
