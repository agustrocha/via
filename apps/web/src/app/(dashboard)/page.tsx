'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ServiceStatusBadge } from '@/features/services/components/ServiceStatusBadge'
import { ServiceTypeBadge } from '@/features/services/components/ServiceTypeBadge'
import { DriverChip } from '@/features/assignments/components/AssignmentChips'
import { VehicleChip } from '@/features/assignments/components/AssignmentChips'
import { useServices } from '@/features/services/hooks/useServices'
import { useIncidents } from '@/features/incidents/hooks/useIncidents'
import { useVehicles } from '@/features/vehicles/hooks/useVehicles'
import { useDrivers } from '@/features/drivers/hooks/useDrivers'
import { useRecentActivity } from '@/features/services/hooks/useRecentActivity'
import { useRealtimeDashboard } from '@/features/dashboard/hooks/useRealtimeDashboard'
import { getServiceRiskLevel } from '@/domain/services/service-rules'
import { formatTime } from '@/shared/utils/format'
import { Button } from '@/shared/components/ui/Button'
import {
  Plus, AlertTriangle, ArrowRight, Wifi, WifiOff, Map, ChevronRight, ChevronLeft,
  Activity, Calendar, Clock,
} from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import type { Service } from '@/domain/services/service.types'
import type { Driver } from '@/domain/drivers/driver.types'
import type { Vehicle } from '@/domain/vehicles/vehicle.types'

// ─── Helpers ────────────────────────────────────────────────

function getGreeting(): string {
  const h = new Date().getHours()
  if (h < 13) return 'Buenos días'
  if (h < 21) return 'Buenas tardes'
  return 'Buenas noches'
}

function diffFromNow(date: Date, now: Date): string {
  const diffMs  = date.getTime() - now.getTime()
  const diffMin = Math.round(diffMs / 60_000)
  if (Math.abs(diffMin) < 1) return 'ahora'
  if (diffMin > 0) return diffMin < 60 ? `en ${diffMin}m` : `en ${Math.floor(diffMin / 60)}h`
  const abs = -diffMin
  return abs < 60 ? `hace ${abs}m` : `hace ${Math.floor(abs / 60)}h`
}

function serviceProgress(svc: Service, now: Date): number | null {
  if (!svc.estimatedEndDateTime) return null
  const total   = svc.estimatedEndDateTime.getTime() - svc.pickupDateTime.getTime()
  const elapsed = now.getTime() - svc.pickupDateTime.getTime()
  if (total <= 0) return null
  return Math.max(0, Math.min(1, elapsed / total))
}

function activityText(type: string, metadata: Record<string, unknown>): string {
  switch (type) {
    case 'status_changed': return `Estado → ${metadata.status ?? ''}`
    case 'assigned':       return 'Servicio asignado a conductor y vehículo'
    case 'unassigned':     return 'Conductor desasignado del servicio'
    case 'driver_notified':return 'Conductor notificado'
    case 'delay_reported': return `Retraso reportado${metadata.minutes ? ` · +${metadata.minutes}m` : ''}`
    case 'note_added':     return `Nota: ${metadata.text ?? ''}`
    case 'incident_created': return 'Incidencia reportada'
    case 'incident_resolved': return 'Incidencia resuelta'
    default: return type
  }
}

function activityTone(type: string): string {
  if (type === 'incident_created') return 'crit'
  if (type === 'delay_reported')   return 'warn'
  if (type === 'status_changed')   return 'info'
  if (type === 'assigned')         return 'ok'
  return 'neutral'
}

// ─── Page ────────────────────────────────────────────────────

export default function DashboardPage() {
  const router = useRouter()
  const now    = useMemo(() => new Date(), [])
  const [selectedDate, setSelectedDate] = useState(() => new Date())

  const isToday   = selectedDate.toDateString() === now.toDateString()
  const isFuture  = selectedDate > now

  function goDay(delta: number) {
    setSelectedDate(d => {
      const next = new Date(d)
      next.setDate(next.getDate() + delta)
      return next
    })
  }

  const { data: services  = [] } = useServices({ date: selectedDate })
  const { data: incidents = [] } = useIncidents({ status: 'open' })
  const { data: vehicles  = [] } = useVehicles()
  const { data: drivers   = [] } = useDrivers()
  const { data: activity  = [] } = useRecentActivity(selectedDate)
  const realtime = useRealtimeDashboard(selectedDate)

  const driverMap = useMemo(
    () => Object.fromEntries(drivers.map((d: Driver) => [d.id, d])),
    [drivers],
  )
  const vehicleMap = useMemo(
    () => Object.fromEntries(vehicles.map((v: Vehicle) => [v.id, v])),
    [vehicles],
  )

  const activeNow  = useMemo(() =>
    services.filter(s => ['on_the_way', 'arrived_pickup', 'passenger_on_board'].includes(s.status)),
    [services],
  )
  const upcoming   = useMemo(() =>
    services
      .filter(s => ['assigned', 'driver_notified', 'pending_assignment'].includes(s.status))
      .sort((a, b) => a.pickupDateTime.getTime() - b.pickupDateTime.getTime())
      .slice(0, 8),
    [services],
  )
  const completed  = useMemo(() => services.filter(s => s.status === 'completed'), [services])
  const unassigned = useMemo(() => services.filter(s => s.status === 'pending_assignment'), [services])
  const atRisk     = useMemo(() =>
    services.filter(s => getServiceRiskLevel(s, now) !== 'none'),
    [services, now],
  )
  const next3h     = useMemo(() => {
    const limit = new Date(now.getTime() + 3 * 60 * 60 * 1000)
    return services.filter(s =>
      s.pickupDateTime >= now && s.pickupDateTime <= limit &&
      !['completed', 'cancelled', 'no_show'].includes(s.status),
    )
  }, [services, now])

  // Recursos
  const driverStats = useMemo(() => ({
    onService:   drivers.filter(d => d.status === 'on_service').length,
    available:   drivers.filter(d => d.status === 'available').length,
    unavailable: drivers.filter(d => d.status === 'unavailable').length,
    inactive:    drivers.filter(d => d.status === 'inactive').length,
  }), [drivers])

  const vehicleStats = useMemo(() => ({
    assigned:     vehicles.filter(v => v.status === 'assigned').length,
    available:    vehicles.filter(v => v.status === 'available').length,
    maintenance:  vehicles.filter(v => v.status === 'maintenance').length,
    unavailable:  vehicles.filter(v => v.status === 'unavailable').length,
  }), [vehicles])

  const dateLabel = selectedDate.toLocaleDateString('es-ES', {
    weekday: 'short', day: 'numeric', month: 'long', year: 'numeric',
  })

  return (
    <div className="flex flex-1 flex-col overflow-auto">

      {/* Header */}
      <div className="flex shrink-0 items-end justify-between border-b border-line bg-bg-elev px-5 py-3">
        <div>
          <div className="mb-1.5 flex items-center gap-1.5">
            <button
              onClick={() => goDay(-1)}
              className="grid h-[22px] w-[22px] place-items-center rounded-xs border border-line text-text-muted transition-colors hover:bg-bg-hover hover:text-text"
            >
              <ChevronLeft size={12} />
            </button>
            <label className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-xs border px-2 py-0.5 text-2xs font-semibold uppercase tracking-widest transition-colors',
              isToday
                ? 'border-transparent text-text-muted'
                : 'border-accent bg-accent-soft font-medium text-accent-text',
            )}>
              <Calendar size={10} />
              {dateLabel}
              <input
                type="date"
                value={selectedDate.toISOString().split('T')[0]}
                onChange={e => {
                  if (e.target.value) {
                    const p = e.target.value.split('-')
                    setSelectedDate(new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])))
                  }
                }}
                className="sr-only"
              />
            </label>
            <button
              onClick={() => goDay(1)}
              className="grid h-[22px] w-[22px] place-items-center rounded-xs border border-line text-text-muted transition-colors hover:bg-bg-hover hover:text-text"
            >
              <ChevronRight size={12} />
            </button>
            {!isToday && (
              <button
                onClick={() => setSelectedDate(new Date())}
                className="inline-flex items-center gap-1 rounded-xs border border-transparent px-1.5 py-0.5 text-2xs text-text-muted transition-colors hover:bg-bg-hover hover:text-text"
              >
                <Clock size={10} />
                Hoy
              </button>
            )}
          </div>
          <h1 className="text-2xl font-semibold leading-none tracking-tight text-text">
            {isToday ? `${getGreeting()}.` : isFuture ? 'Planificación.' : 'Histórico.'}{' '}
            <span className="font-normal text-text-dim">
              {services.length} servicio{services.length !== 1 ? 's' : ''}{isToday ? ' hoy.' : '.'}
            </span>
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {/* Indicador Realtime — solo visible cuando se ve hoy */}
          <div className={cn(
            'transition-opacity',
            !isToday && 'pointer-events-none opacity-0',
          )} />
          <div className={cn(
            'inline-flex items-center gap-1.5 rounded-sm border px-2 py-1 text-xs transition-colors',
            realtime.status === 'connected'
              ? 'border-ok-soft bg-ok-soft text-ok-text'
              : realtime.status === 'connecting'
              ? 'border-line bg-bg-sunken text-text-dim'
              : 'border-warn-soft bg-warn-soft text-warn-text',
          )}>
            {realtime.status === 'connected'
              ? <span className="live-dot" />
              : realtime.status === 'connecting'
              ? <Wifi size={11} className="animate-pulse" />
              : <WifiOff size={11} />
            }
            {realtime.status === 'connected'
              ? realtime.lastUpdate
                ? `Actualizado ${realtime.lastUpdate.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`
                : 'En directo'
              : realtime.status === 'connecting'
              ? 'Conectando…'
              : 'Sin conexión'
            }
            {realtime.updateCount > 0 && (
              <span className="font-mono tabular-nums">·{realtime.updateCount}</span>
            )}
          </div>

          <Button variant="default" size="sm" onClick={() => router.push('/map')}>
            <Map size={12} />
            Mapa
          </Button>
          <Button variant="primary" size="sm" onClick={() => router.push('/services/new')}>
            <Plus size={12} />
            Nuevo servicio
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-4 p-5">

        {/* ── Alerta de riesgo crítico ──────────────────────── */}
        {atRisk.length > 0 && (
          <div className="flex items-start gap-3 rounded-md border border-crit-soft bg-crit-soft/20 px-4 py-3">
            <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md bg-crit-soft text-crit-text">
              <AlertTriangle size={14} />
            </span>
            <div className="flex-1">
              <p className="text-md font-semibold text-crit-text">
                {atRisk.length} servicio{atRisk.length !== 1 ? 's' : ''} requieren atención inmediata
              </p>
              <p className="mt-0.5 text-base text-text-muted">
                {atRisk.map(s => s.code).join(', ')} — riesgo de no completarse a tiempo.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={() => router.push('/services?view=incidents')}>
                Ver todos
              </Button>
            </div>
          </div>
        )}

        {/* KPIs */}
        <div className="grid grid-cols-5 gap-3">
          <StatKpi
            label="En curso"
            value={activeNow.length}
            total={services.length}
            sub={`${driverStats.onService} conductores en ruta`}
            tone="info"
          />
          <StatKpi
            label="Próximas 3 h"
            value={next3h.length}
            sub="Recogidas planificadas"
            tone="ok"
          />
          <StatKpi
            label="Sin asignar"
            value={unassigned.length}
            sub="Requieren acción"
            tone={unassigned.length > 0 ? 'warn' : 'ok'}
          />
          <StatKpi
            label="Incidencias"
            value={incidents.length}
            sub="Hoy"
            tone={incidents.length > 0 ? 'crit' : 'ok'}
          />
          <StatKpi
            label="Completados"
            value={completed.length}
            total={services.length}
            sub={services.length > 0
              ? `${Math.round((completed.length / services.length) * 100)}% on-time`
              : '—'
            }
            tone="ok"
          />
        </div>

        {/* Dos columnas */}
        <div className="grid gap-4" style={{ gridTemplateColumns: '1.6fr 1fr' }}>

          {/* ── Columna izquierda ─────────────────────────── */}
          <div className="flex flex-col gap-4">

            {/* Ahora mismo */}
            <div className="rounded-md border border-line bg-bg-elev">
              <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
                <span className="h-1.5 w-1.5 animate-live-dot rounded-full bg-ok" />
                <h2 className="text-md font-semibold text-text">Ahora mismo</h2>
                <span className="text-base text-text-dim">{activeNow.length} servicios activos</span>
                <div className="flex-1" />
                <Button variant="ghost" size="sm" onClick={() => router.push('/map')}>
                  <Map size={11} />
                  Ver en mapa
                </Button>
              </div>

              {activeNow.length === 0 ? (
                <p className="px-4 py-4 text-base text-text-dim">
                  Ningún servicio activo en este momento.
                </p>
              ) : (
                <div>
                  {activeNow.map((svc) => {
                    const driver   = svc.assignment?.driverId  ? driverMap[svc.assignment.driverId]   : null
                    const vehicle  = svc.assignment?.vehicleId ? vehicleMap[svc.assignment.vehicleId] : null
                    const progress = serviceProgress(svc, now)
                    const risk     = getServiceRiskLevel(svc, now)
                    const isWarn   = risk !== 'none'

                    return (
                      <div
                        key={svc.id}
                        className="grid cursor-pointer items-center gap-3 border-t border-line px-4 py-2.5 transition-colors hover:bg-bg-hover"
                        style={{ gridTemplateColumns: '88px 1fr 180px 110px' }}
                        onClick={() => router.push(`/services/${svc.id}`)}
                      >
                        {/* ID + tipo */}
                        <div className="flex flex-col gap-0.5">
                          <span className="font-mono text-xs text-text-dim">{svc.code}</span>
                          <ServiceTypeBadge type={svc.type} />
                        </div>

                        {/* Status + ruta + barra */}
                        <div className="flex min-w-0 flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <ServiceStatusBadge status={svc.status} />
                            {svc.flightNumber && (
                              <span className="font-mono text-xs text-text-muted">
                                {svc.flightNumber}
                              </span>
                            )}
                            {isWarn && (
                              <AlertTriangle size={11} className="shrink-0 text-warn-text" />
                            )}
                          </div>
                          <div className="flex min-w-0 items-center gap-1.5 text-base text-text">
                            <span className="truncate">{svc.origin}</span>
                            <ArrowRight size={11} className="shrink-0 text-text-dim" />
                            <span className="truncate text-text-muted">{svc.destination}</span>
                          </div>
                          {progress !== null && (
                            <div className="h-1 overflow-hidden rounded-full bg-bg-sunken">
                              <div
                                className={cn(
                                  'h-full rounded-full transition-all',
                                  isWarn ? 'bg-warn' : 'bg-ok',
                                )}
                                style={{ width: `${progress * 100}%` }}
                              />
                            </div>
                          )}
                        </div>

                        {/* Driver + vehicle */}
                        <div className="flex flex-wrap items-center gap-1.5">
                          <DriverChip driver={driver ?? null} />
                          <VehicleChip vehicle={vehicle ?? null} />
                        </div>

                        {/* Horas */}
                        <div className="flex flex-col items-end gap-0.5">
                          <span className="font-mono text-sm font-medium tabular-nums text-text">
                            {formatTime(svc.pickupDateTime)}
                            <span className="text-text-dim"> → </span>
                            {svc.estimatedEndDateTime ? formatTime(svc.estimatedEndDateTime) : '—'}
                          </span>
                          <span className="text-xs text-text-dim">
                            {svc.passengerCount} pax
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Próximos servicios */}
            <div className="overflow-hidden rounded-md border border-line bg-bg-elev">
              <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
                <h2 className="text-md font-semibold text-text">Próximos servicios</h2>
                <span className="text-base text-text-dim">Próximas 3 horas</span>
                <div className="flex-1" />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => router.push('/services')}
                >
                  Ver todos
                  <ChevronRight size={11} />
                </Button>
              </div>

              {upcoming.length === 0 ? (
                <p className="px-4 py-4 text-base text-text-dim">
                  No hay próximos servicios pendientes.
                </p>
              ) : (
                <table className="w-full border-collapse text-base">
                  <thead>
                    <tr>
                      {['Hora', 'ID', 'Ruta', 'Cliente', 'Pax', 'Asignación', ''].map(h => (
                        <th
                          key={h}
                          className="border-b border-line bg-bg-sunken px-3 py-1.5 text-left text-2xs font-medium uppercase tracking-widest text-text-muted"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {upcoming.map((svc) => {
                      const driver  = svc.assignment?.driverId  ? driverMap[svc.assignment.driverId]   : null
                      const vehicle = svc.assignment?.vehicleId ? vehicleMap[svc.assignment.vehicleId] : null
                      const risk    = getServiceRiskLevel(svc, now)
                      const isAtRisk = risk !== 'none'
                      const client  = svc.agencyName || svc.customerName || null

                      return (
                        <tr
                          key={svc.id}
                          className={cn(
                            'group cursor-pointer border-b border-line transition-colors hover:bg-bg-hover',
                            svc.status === 'pending_assignment' && 'row-accent-warn',
                            risk === 'high' && 'row-accent-crit',
                          )}
                          onClick={() => router.push(`/services/${svc.id}`)}
                        >
                          <td className="h-row px-3 py-0">
                            <div className="flex flex-col gap-0">
                              <span className="font-mono text-xs font-medium tabular-nums text-text">
                                {formatTime(svc.pickupDateTime)}
                              </span>
                              <span className="text-2xs text-text-dim">
                                {diffFromNow(svc.pickupDateTime, now)}
                              </span>
                            </div>
                          </td>
                          <td className="h-row px-3 py-0">
                            <span className="font-mono text-xs text-accent-text">{svc.code}</span>
                          </td>
                          <td className="h-row max-w-[220px] px-3 py-0">
                            <div className="flex min-w-0 items-center gap-1.5">
                              <ServiceTypeBadge type={svc.type} />
                              <span className="truncate text-text">{svc.origin}</span>
                              {isAtRisk && (
                                <span className="shrink-0 rounded-xs border border-warn-soft bg-warn-soft px-1 py-0 text-2xs font-medium text-warn-text">
                                  en riesgo
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="h-row px-3 py-0">
                            <span className="truncate text-base text-text-muted">
                              {client ?? <span className="text-text-dim">—</span>}
                            </span>
                          </td>
                          <td className="h-row px-3 py-0 font-mono text-xs tabular-nums text-text-muted">
                            {svc.passengerCount}
                          </td>
                          <td className="h-row px-3 py-0">
                            <div className="flex items-center gap-1.5">
                              <DriverChip driver={driver ?? null} />
                              <VehicleChip vehicle={vehicle ?? null} />
                            </div>
                          </td>
                          <td className="h-row px-2 py-0">
                            <button
                              className="grid h-6 w-6 place-items-center rounded-xs border border-transparent text-text-dim opacity-0 transition-all hover:border-line hover:bg-bg-elev hover:text-text group-hover:opacity-100"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <ChevronRight size={12} />
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Columna derecha */}
          <div className="flex flex-col gap-4">

            {/* Actividad en directo */}
            <div className={cn(
              'flex flex-1 flex-col overflow-hidden rounded-md border bg-bg-elev transition-colors duration-500',
              realtime.status === 'connected' && realtime.lastUpdate
                ? 'border-ok/40'
                : 'border-line',
            )}>
              <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
                <h2 className="text-md font-semibold text-text">Actividad en directo</h2>
                <span className="text-base text-text-dim">últimas 5 h</span>
                <div className="flex-1" />
                {realtime.status === 'connected' && (
                  <span className="live-dot" />
                )}
              </div>

              <div className="flex flex-col overflow-auto py-1">
                {activity.length === 0 ? (
                  <p className="px-4 py-4 text-base text-text-dim">
                    No hay actividad reciente registrada.
                  </p>
                ) : (
                  activity.map((ev, i) => {
                    const tone = activityTone(ev.type)
                    const toneIcon: Record<string, string> = {
                      crit:    'bg-crit-soft text-crit-text',
                      warn:    'bg-warn-soft text-warn-text',
                      ok:      'bg-ok-soft text-ok-text',
                      info:    'bg-accent-soft text-accent-text',
                      neutral: 'bg-bg-sunken text-text-dim',
                    }
                    return (
                      <div
                        key={ev.id}
                        className="grid items-start gap-2 px-4 py-2"
                        style={{ gridTemplateColumns: '44px 18px 1fr' }}
                      >
                        <span className="font-mono text-xs text-text-dim">
                          {formatTime(ev.createdAt)}
                        </span>
                        <span className={cn(
                          'mt-0.5 grid h-[18px] w-[18px] place-items-center rounded-xs',
                          toneIcon[tone] ?? toneIcon.neutral,
                        )}>
                          <Activity size={10} />
                        </span>
                        <div className="flex flex-col gap-0.5">
                          <span className="text-base text-text leading-snug">
                            {activityText(ev.type, ev.metadata)}
                          </span>
                          {ev.serviceCode && (
                            <span className="font-mono text-xs text-text-dim">{ev.serviceCode}</span>
                          )}
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>

            {/* Recursos */}
            <div className="shrink-0 rounded-md border border-line bg-bg-elev">
              <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
                <h2 className="text-md font-semibold text-text">Recursos</h2>
                <div className="flex-1" />
                <Button variant="ghost" size="sm" onClick={() => router.push('/drivers')}>
                  Gestionar
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3">
                {/* Conductores */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium text-text-muted">Conductores</span>
                    <span className="font-mono text-xs text-text-dim">{drivers.length}</span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {[
                      { label: 'En ruta',      val: driverStats.onService,  color: 'bg-ok' },
                      { label: 'Disponibles',  val: driverStats.available,  color: 'bg-accent' },
                      { label: 'No disponible',val: driverStats.unavailable, color: 'bg-warn' },
                      { label: 'Inactivo',     val: driverStats.inactive,   color: 'bg-text-dim' },
                    ].map(({ label, val, color }) => (
                      <div key={label} className="flex items-center justify-between text-base">
                        <span className="flex items-center gap-1.5 text-text-muted">
                          <span className={cn('h-1.5 w-1.5 rounded-full', color)} />
                          {label}
                        </span>
                        <span className="font-mono text-xs font-medium tabular-nums text-text">
                          {val}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Vehículos */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium text-text-muted">Vehículos</span>
                    <span className="font-mono text-xs text-text-dim">{vehicles.length}</span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {[
                      { label: 'En servicio',  val: vehicleStats.assigned,    color: 'bg-ok' },
                      { label: 'Disponibles',  val: vehicleStats.available,   color: 'bg-accent' },
                      { label: 'Mantenimiento',val: vehicleStats.maintenance, color: 'bg-crit' },
                      { label: 'No disponible',val: vehicleStats.unavailable, color: 'bg-warn' },
                    ].map(({ label, val, color }) => (
                      <div key={label} className="flex items-center justify-between text-base">
                        <span className="flex items-center gap-1.5 text-text-muted">
                          <span className={cn('h-1.5 w-1.5 rounded-full', color)} />
                          {label}
                        </span>
                        <span className="font-mono text-xs font-medium tabular-nums text-text">
                          {val}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Stat KPI card ───────────────────────────────────────────

interface StatKpiProps {
  label: string
  value: number
  total?: number
  sub?: string
  tone?: 'ok' | 'warn' | 'crit' | 'info'
}

function StatKpi({ label, value, total, sub, tone = 'ok' }: StatKpiProps) {
  const bar: Record<string, string> = {
    ok:   'bg-ok',
    warn: 'bg-warn',
    crit: 'bg-crit',
    info: 'bg-accent',
  }
  const val: Record<string, string> = {
    ok:   'text-text',
    warn: 'text-warn-text',
    crit: 'text-crit-text',
    info: 'text-accent-text',
  }

  return (
    <div className="relative flex flex-col gap-1.5 rounded-md border border-line bg-bg-elev px-3.5 py-3 transition-colors hover:border-line-strong">
      <span
        className={cn('absolute inset-y-3 left-0 w-0.5 rounded-full', bar[tone])}
        aria-hidden
      />
      <p className="pl-1 text-2xs font-medium uppercase tracking-widest text-text-muted">{label}</p>
      <p className={cn('pl-1 font-mono text-3xl font-semibold tracking-tight', val[tone])}>
        {value}
        {total !== undefined && (
          <span className="ml-1.5 text-lg font-normal text-text-dim">/ {total}</span>
        )}
      </p>
      {sub && <p className="pl-1 text-xs text-text-dim">{sub}</p>}
    </div>
  )
}
