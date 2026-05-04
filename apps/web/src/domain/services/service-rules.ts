import type { Service } from './service.types'

export type RiskLevel = 'none' | 'low' | 'medium' | 'high'

const ACTIVE_STATUSES = new Set([
  'pending_assignment',
  'assigned',
  'driver_notified',
  'on_the_way',
  'arrived_pickup',
  'passenger_on_board',
])

// Tiempo en minutos hasta el pickup a partir del cual se considera riesgo
const RISK_THRESHOLDS = {
  high:   30,   // < 30 min sin asignar/notificar → riesgo alto
  medium: 60,   // < 60 min
  low:    120,  // < 120 min
}

export function getServiceRiskLevel(service: Service, now: Date): RiskLevel {
  if (!ACTIVE_STATUSES.has(service.status)) return 'none'
  if (service.status === 'incident') return 'high'

  const minutesUntilPickup =
    (service.pickupDateTime.getTime() - now.getTime()) / 60_000

  // Ya pasó la hora de recogida y no está completado → alto riesgo
  if (minutesUntilPickup < 0) return 'high'

  const notYetOnTheWay = ['pending_assignment', 'assigned', 'driver_notified'].includes(
    service.status,
  )

  if (notYetOnTheWay) {
    if (minutesUntilPickup < RISK_THRESHOLDS.high)   return 'high'
    if (minutesUntilPickup < RISK_THRESHOLDS.medium) return 'medium'
    if (minutesUntilPickup < RISK_THRESHOLDS.low)    return 'low'
  }

  return 'none'
}

export function isServiceActive(service: Service): boolean {
  return ACTIVE_STATUSES.has(service.status)
}

export function isServiceEditable(service: Service): boolean {
  return ['draft', 'pending_assignment', 'assigned'].includes(service.status)
}

export function serviceOverlapsWith(
  a: Pick<Service, 'pickupDateTime' | 'estimatedEndDateTime'>,
  b: Pick<Service, 'pickupDateTime' | 'estimatedEndDateTime'>,
  bufferMinutes = 0,
): boolean {
  const aStart = a.pickupDateTime.getTime()
  const aEnd   = (a.estimatedEndDateTime ?? a.pickupDateTime).getTime() + bufferMinutes * 60_000
  const bStart = b.pickupDateTime.getTime()
  const bEnd   = (b.estimatedEndDateTime ?? b.pickupDateTime).getTime() + bufferMinutes * 60_000

  return aStart < bEnd && bStart < aEnd
}
