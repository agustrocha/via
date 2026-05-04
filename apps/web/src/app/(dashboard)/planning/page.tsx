'use client'

import { useMemo, useRef, useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import * as Tooltip from '@radix-ui/react-tooltip'
import { useServices } from '@/features/services/hooks/useServices'
import { useDrivers } from '@/features/drivers/hooks/useDrivers'
import { useAssignService } from '@/features/assignments/hooks/useAssignService'
import { QuickAssignModal } from '@/features/assignments/components/QuickAssignModal'
import { getServiceRiskLevel } from '@/domain/services/service-rules'
import { SERVICE_STATUS_CONFIG } from '@/domain/services/service-status'
import { formatTime } from '@/shared/utils/format'
import { Calendar, ChevronLeft, ChevronRight, Clock, UserRoundPlus, X } from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import type { Service } from '@/domain/services/service.types'
import type { Driver } from '@/domain/drivers/driver.types'

// ── Constantes del timeline ──────────────────────────────────────────────────
const START_HOUR = 6
const END_HOUR   = 22
const PX_PER_MIN = 2
const LANE_H     = 52
const LABEL_W    = 164
const TOTAL_MIN  = (END_HOUR - START_HOUR) * 60
const TOTAL_W    = TOTAL_MIN * PX_PER_MIN
const HOURS      = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => START_HOUR + i)

// ── Helpers de posición ───────────────────────────────────────────────────────
function minutesFromStart(date: Date) {
  return (date.getHours() - START_HOUR) * 60 + date.getMinutes()
}
function timeToX(date: Date) {
  return Math.max(0, minutesFromStart(date)) * PX_PER_MIN
}
function durationPx(start: Date, end: Date) {
  return Math.max(15, (end.getTime() - start.getTime()) / 60_000) * PX_PER_MIN
}

// ── Color de bloques ──────────────────────────────────────────────────────────
function blockStyle(svc: Service, now: Date): React.CSSProperties {
  const risk = getServiceRiskLevel(svc, now)
  if (svc.status === 'incident' || risk === 'high')
    return { background: 'var(--crit-soft)', borderColor: 'var(--crit)', color: 'var(--crit-text)' }
  if (svc.status === 'pending_assignment')
    return { background: 'var(--violet-soft)', borderColor: 'var(--violet)', color: 'var(--violet-text)' }
  if (svc.status === 'completed')
    return { background: 'var(--bg-sunken)', borderColor: 'var(--line)', color: 'var(--text-dim)' }
  if (svc.status === 'cancelled')
    return { background: 'var(--bg-sunken)', borderColor: 'var(--line)', color: 'var(--text-dim)', opacity: 0.5 }
  if (risk === 'medium' || risk === 'low')
    return { background: 'var(--warn-soft)', borderColor: 'var(--warn)', color: 'var(--warn-text)' }
  if (['on_the_way', 'arrived_pickup', 'passenger_on_board'].includes(svc.status))
    return { background: 'var(--ok-soft)', borderColor: 'var(--ok)', color: 'var(--ok-text)' }
  return { background: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent-text)' }
}

// ── Bloque de servicio (draggable) ────────────────────────────────────────────
interface ServiceBlockProps {
  svc:          Service
  now:          Date
  isDragging:   boolean
  onDragStart:  (e: React.DragEvent, svc: Service) => void
  onDragEnd:    () => void
}

function ServiceBlock({ svc, now, isDragging, onDragStart, onDragEnd }: ServiceBlockProps) {
  const router    = useRouter()
  const x         = timeToX(svc.pickupDateTime)
  const endTime   = svc.estimatedEndDateTime ?? new Date(svc.pickupDateTime.getTime() + 60 * 60_000)
  const width     = Math.max(24, durationPx(svc.pickupDateTime, endTime))
  const style     = blockStyle(svc, now)
  const statusLbl = SERVICE_STATUS_CONFIG[svc.status].label
  const canDrag   = !['completed', 'cancelled', 'no_show'].includes(svc.status)

  return (
    <Tooltip.Root delayDuration={300}>
      <Tooltip.Trigger asChild>
        <button
          draggable={canDrag}
          onDragStart={canDrag ? (e) => onDragStart(e, svc) : undefined}
          onDragEnd={canDrag ? onDragEnd : undefined}
          onClick={() => router.push(`/services/${svc.id}`)}
          className={cn(
            'absolute top-1.5 h-[calc(100%-12px)] rounded-xs border px-1.5 text-left',
            'transition-all focus:outline-none focus:ring-2 focus:ring-accent',
            canDrag ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer',
            isDragging ? 'opacity-30 scale-95' : 'hover:brightness-95',
          )}
          style={{ left: x, width, ...style }}
        >
          <span className="block truncate font-mono text-[10px] font-medium leading-tight">
            {formatTime(svc.pickupDateTime)}
          </span>
          {width > 72 && (
            <span className="block truncate text-[10px] leading-tight opacity-80">
              {svc.origin}
            </span>
          )}
        </button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="top"
          align="start"
          sideOffset={6}
          className="z-50 max-w-[260px] rounded-sm border border-line bg-bg-elev px-3 py-2 shadow-2 text-base"
        >
          <p className="font-semibold text-text">{svc.code} — {statusLbl}</p>
          <p className="mt-0.5 text-text-muted">
            {formatTime(svc.pickupDateTime)} → {formatTime(endTime)}
          </p>
          <p className="mt-0.5 text-text-muted truncate">{svc.origin}</p>
          <p className="text-text-dim truncate">{svc.destination}</p>
          {svc.passengerCount > 0 && (
            <p className="mt-0.5 text-text-dim">{svc.passengerCount} pax</p>
          )}
          {canDrag && (
            <p className="mt-1.5 border-t border-line pt-1.5 text-2xs text-text-dim">
              Arrastra para reasignar
            </p>
          )}
          <Tooltip.Arrow className="fill-line" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}

// ── Gap de cadena ─────────────────────────────────────────────────────────────
interface Gap {
  x:       number  // posición left en px
  width:   number  // ancho en px
  minutes: number  // minutos disponibles (negativo = solapamiento)
}

// ── Lane ──────────────────────────────────────────────────────────────────────
interface LaneProps {
  laneKey:       string
  label:         string
  sublabel?:     string | undefined
  services:      Service[]
  gaps:          Gap[]
  now:           Date
  isLast?:       boolean
  isUnassigned?: boolean
  isDragOver:    boolean
  isDragging:    boolean
  draggingId:    string | null
  onLabelClick?: (() => void) | undefined
  onDragStart:   (e: React.DragEvent, svc: Service) => void
  onDragEnd:     () => void
  onDragOver:    (e: React.DragEvent, laneKey: string) => void
  onDragLeave:   () => void
  onDrop:        (e: React.DragEvent, laneKey: string) => void
}

function GanttLane({
  laneKey, label, sublabel, services, gaps, now, isLast,
  isUnassigned, isDragOver, isDragging, draggingId,
  onLabelClick, onDragStart, onDragEnd, onDragOver, onDragLeave, onDrop,
}: LaneProps) {
  const nowX       = timeToX(now)
  const nowVisible = nowX >= 0 && nowX <= TOTAL_W
  const canDrop    = !isUnassigned

  return (
    <div className="flex" style={{ height: LANE_H }}>
      {/* Label (sticky) — clicable para abrir jornada del conductor */}
      <div
        onClick={!isUnassigned && !isDragOver ? onLabelClick : undefined}
        className={cn(
          'sticky left-0 z-10 flex shrink-0 flex-col justify-center gap-0.5 border-r px-3 transition-colors',
          !isLast && 'border-b border-line',
          isDragOver && canDrop ? 'border-r-accent' : 'border-r-line',
          !isUnassigned && 'cursor-pointer hover:bg-bg-hover',
        )}
        style={{
          width: LABEL_W,
          backgroundColor: isUnassigned
            ? 'color-mix(in oklch, var(--violet-soft) 40%, var(--bg-elev))'
            : isDragOver && canDrop
            ? 'color-mix(in oklch, var(--accent-soft) 60%, var(--bg-elev))'
            : 'var(--bg-elev)',
        }}
      >
        <span className={cn(
          'truncate text-xs font-medium leading-tight',
          isUnassigned ? 'text-violet-text' : isDragOver && canDrop ? 'text-accent-text' : 'text-text',
        )}>
          {isDragOver && canDrop
            ? <span className="flex items-center gap-1"><UserRoundPlus size={10} /> Soltar aquí</span>
            : label
          }
        </span>
        {!isDragOver && sublabel && (
          <span className="truncate text-2xs text-text-dim">{sublabel}</span>
        )}
        <span className="font-mono text-2xs text-text-dim tabular-nums">
          {services.length} svc
        </span>
      </div>

      {/* Área de timeline */}
      <div
        className={cn(
          'relative shrink-0 transition-colors',
          !isLast && 'border-b border-line',
          isDragOver && canDrop && 'border-b-accent/40',
        )}
        style={{
          width: TOTAL_W,
          backgroundColor: isUnassigned
            ? 'color-mix(in oklch, var(--violet-soft) 20%, var(--bg))'
            : isDragOver && canDrop
            ? 'color-mix(in oklch, var(--accent-soft) 30%, var(--bg))'
            : undefined,
        }}
        onDragOver={canDrop ? (e) => onDragOver(e, laneKey) : undefined}
        onDragLeave={canDrop ? onDragLeave : undefined}
        onDrop={canDrop ? (e) => onDrop(e, laneKey) : undefined}
      >
        {/* Guías verticales por hora */}
        {HOURS.map((h) => (
          <div
            key={h}
            className="absolute top-0 bottom-0 w-px bg-line/60"
            style={{ left: (h - START_HOUR) * 60 * PX_PER_MIN }}
          />
        ))}

        {/* Gaps de cadena — franjas coloreadas entre servicios consecutivos */}
        {gaps.map((gap, i) => {
          const isCritical = gap.minutes < 10
          return (
            <div
              key={i}
              className={cn(
                'pointer-events-none absolute top-0 z-10 flex h-full items-center justify-center',
                isCritical ? 'bg-crit/15' : 'bg-warn/15',
              )}
              style={{ left: gap.x, width: Math.max(4, gap.width) }}
            >
              {gap.width >= 22 && (
                <span className={cn(
                  'rounded-xs px-0.5 font-mono text-[9px] font-bold leading-none',
                  isCritical ? 'text-crit-text' : 'text-warn-text',
                )}>
                  {gap.minutes <= 0 ? '!' : `${gap.minutes}m`}
                </span>
              )}
            </div>
          )
        })}

        {/* Bloques */}
        {services.map((svc) => (
          <ServiceBlock
            key={svc.id}
            svc={svc}
            now={now}
            isDragging={draggingId === svc.id}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
          />
        ))}

        {/* Drop hint */}
        {isDragging && !isDragOver && canDrop && (
          <div className="pointer-events-none absolute inset-0 border border-dashed border-line/40" />
        )}

        {/* Línea NOW */}
        {nowVisible && (
          <div
            className="absolute top-0 bottom-0 z-20 w-[2px] bg-crit"
            style={{ left: nowX }}
          />
        )}
      </div>
    </div>
  )
}

// ── Panel de jornada del conductor ────────────────────────────────────────────
interface DriverDayPanelProps {
  driverId:  string
  driverMap: Record<string, Driver>
  services:  Service[]
  now:       Date
  onClose:   () => void
}

function DriverDayPanel({ driverId, driverMap, services, now, onClose }: DriverDayPanelProps) {
  const driver = driverMap[driverId]
  if (!driver) return null

  const sorted = [...services].sort((a, b) => a.pickupDateTime.getTime() - b.pickupDateTime.getTime())

  let totalWorkMin = 0
  for (const svc of sorted) {
    const end = svc.estimatedEndDateTime ?? new Date(svc.pickupDateTime.getTime() + 60 * 60_000)
    totalWorkMin += Math.round((end.getTime() - svc.pickupDateTime.getTime()) / 60_000)
  }

  type Seg = { kind: 'service'; svc: Service } | { kind: 'gap'; minutes: number }
  const segments: Seg[] = []
  for (let i = 0; i < sorted.length; i++) {
    segments.push({ kind: 'service', svc: sorted[i]! })
    if (i < sorted.length - 1) {
      const aEnd = sorted[i]!.estimatedEndDateTime
        ?? new Date(sorted[i]!.pickupDateTime.getTime() + 60 * 60_000)
      const gapMin = Math.round((sorted[i + 1]!.pickupDateTime.getTime() - aEnd.getTime()) / 60_000)
      segments.push({ kind: 'gap', minutes: gapMin })
    }
  }

  return (
    <div className="absolute inset-y-0 right-0 z-40 flex w-[300px] flex-col border-l border-line bg-bg-elev shadow-2">
      {/* Header */}
      <div className="flex items-start gap-2 border-b border-line px-4 py-3">
        <div className="min-w-0 flex-1">
          <div className="font-semibold text-text">{driver.firstName} {driver.lastName}</div>
          {driver.phone && (
            <div className="font-mono text-xs text-text-muted">{driver.phone}</div>
          )}
        </div>
        <button
          onClick={onClose}
          className="grid h-7 w-7 shrink-0 place-items-center rounded-xs border border-transparent text-text-muted transition-colors hover:border-line hover:text-text"
        >
          <X size={14} />
        </button>
      </div>

      {/* Stats */}
      <div className="flex gap-5 border-b border-line px-4 py-2.5">
        <div>
          <div className="text-2xs text-text-dim">Servicios</div>
          <div className="text-sm font-semibold text-text">{sorted.length}</div>
        </div>
        <div>
          <div className="text-2xs text-text-dim">Trabajo</div>
          <div className="text-sm font-semibold text-text">
            {Math.floor(totalWorkMin / 60)}h {totalWorkMin % 60}m
          </div>
        </div>
        <div>
          <div className="text-2xs text-text-dim">Libre</div>
          <div className="text-sm font-semibold text-text-muted">
            {(() => {
              if (sorted.length < 2) return '—'
              const first = sorted[0]!.pickupDateTime
              const last  = sorted[sorted.length - 1]!
              const lastEnd = last.estimatedEndDateTime ?? new Date(last.pickupDateTime.getTime() + 60 * 60_000)
              const spanMin = Math.round((lastEnd.getTime() - first.getTime()) / 60_000)
              const freeMin = Math.max(0, spanMin - totalWorkMin)
              return `${Math.floor(freeMin / 60)}h ${freeMin % 60}m`
            })()}
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="flex-1 overflow-y-auto py-2">
        {sorted.length === 0 ? (
          <div className="px-4 py-6 text-center text-xs text-text-muted">Sin servicios asignados hoy</div>
        ) : (
          segments.map((seg, i) => {
            if (seg.kind === 'gap') {
              const isCrit = seg.minutes < 10
              const isWarn = seg.minutes < 30
              if (!isWarn) return (
                <div key={i} className="mx-4 my-1 h-px bg-line/40" />
              )
              return (
                <div key={i} className={cn(
                  'mx-4 my-1 flex items-center gap-1.5 rounded-xs px-2 py-1 text-2xs font-medium',
                  isCrit ? 'bg-crit/10 text-crit-text' : 'bg-warn/10 text-warn-text',
                )}>
                  <Clock size={9} />
                  {seg.minutes <= 0 ? 'Solapamiento' : `${seg.minutes}m entre servicios`}
                </div>
              )
            }

            const svc    = seg.svc
            const cfg    = SERVICE_STATUS_CONFIG[svc.status]
            const endTime = svc.estimatedEndDateTime ?? new Date(svc.pickupDateTime.getTime() + 60 * 60_000)
            const risk   = getServiceRiskLevel(svc, now)
            const isActive = ['on_the_way', 'arrived_pickup', 'passenger_on_board'].includes(svc.status)

            return (
              <div key={svc.id} className={cn(
                'border-l-2 px-4 py-2 hover:bg-bg-hover',
                isActive           ? 'border-l-ok'   :
                risk === 'high'    ? 'border-l-crit'  :
                risk === 'medium'  ? 'border-l-warn'  :
                                    'border-l-transparent',
              )}>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-medium text-text">{svc.code}</span>
                  <span className="text-2xs text-text-dim">{cfg.label}</span>
                  <span className="ml-auto shrink-0 font-mono text-2xs tabular-nums text-text-muted">
                    {formatTime(svc.pickupDateTime)} – {formatTime(endTime)}
                  </span>
                </div>
                <div className="mt-0.5 truncate text-xs text-text-muted">
                  {svc.origin} → {svc.destination}
                </div>
                {svc.passengerCount > 0 && (
                  <div className="text-2xs text-text-dim">{svc.passengerCount} pax</div>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

// ── Página ────────────────────────────────────────────────────────────────────
export default function PlanningPage() {
  const scrollRef = useRef<HTMLDivElement>(null)

  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [now, setNow]                   = useState<Date>(new Date())

  // Drag state
  const [draggingId,     setDraggingId]     = useState<string | null>(null)
  const [sourceLaneKey,  setSourceLaneKey]  = useState<string | null>(null)
  const [dragOverLaneKey,setDragOverLaneKey]= useState<string | null>(null)

  // Modal para servicios sin vehículo
  const [quickAssignTarget, setQuickAssignTarget] = useState<Service | null>(null)

  // Panel de jornada del conductor
  const [selectedDriverId, setSelectedDriverId] = useState<string | null>(null)

  const assignMutation = useAssignService()

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (!scrollRef.current) return
    const x = Math.max(0, timeToX(now) - 200)
    scrollRef.current.scrollLeft = x
  // solo mount
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const { data: allServices = [], isPending } = useServices({ date: selectedDate })
  const { data: drivers = [] }                = useDrivers()

  const driverMap = useMemo(
    () => Object.fromEntries((drivers as Driver[]).map((d) => [d.id, d])),
    [drivers],
  )

  const lanes = useMemo(() => {
    const visible = allServices.filter((s) => {
      const h = s.pickupDateTime.getHours()
      return h >= START_HOUR && h < END_HOUR
    })
    const unassigned = visible.filter((s) => !s.assignment?.driverId)
    const byDriver   = new Map<string, Service[]>()
    for (const s of visible) {
      const did = s.assignment?.driverId
      if (!did) continue
      const list = byDriver.get(did) ?? []
      list.push(s)
      byDriver.set(did, list)
    }

    // Todos los conductores aparecen, tengan o no servicios ese día
    const driverLanes = (drivers as Driver[])
      .map((driver) => {
        const svcs   = byDriver.get(driver.id) ?? []
        const sorted = svcs.sort((a, b) => a.pickupDateTime.getTime() - b.pickupDateTime.getTime())

        // Calcular gaps de cadena (< 30 min entre servicios consecutivos)
        const gaps: Gap[] = []
        for (let i = 0; i < sorted.length - 1; i++) {
          const a    = sorted[i]!
          const b    = sorted[i + 1]!
          const aEnd = a.estimatedEndDateTime ?? new Date(a.pickupDateTime.getTime() + 60 * 60_000)
          const gapMin = Math.round((b.pickupDateTime.getTime() - aEnd.getTime()) / 60_000)
          if (gapMin < 30) {
            gaps.push({
              x:       timeToX(aEnd),
              width:   Math.max(0, timeToX(b.pickupDateTime) - timeToX(aEnd)),
              minutes: gapMin,
            })
          }
        }

        return {
          key:          driver.id,
          label:        `${driver.firstName} ${driver.lastName}`,
          sublabel:     driver.phone ?? undefined,
          services:     sorted,
          gaps,
          isUnassigned: false,
        }
      })
      .sort((a, b) => a.label.localeCompare(b.label))

    return [
      ...(unassigned.length > 0 ? [{
        key:          '__unassigned__',
        label:        'Sin asignar',
        sublabel:     undefined as string | undefined,
        services:     unassigned.sort((a, b) => a.pickupDateTime.getTime() - b.pickupDateTime.getTime()),
        gaps:         [] as Gap[],
        isUnassigned: true,
      }] : []),
      ...driverLanes,
    ]
  }, [allServices, drivers, driverMap])

  // ── Drag handlers ──────────────────────────────────────────────────────────
  const handleDragStart = useCallback((e: React.DragEvent, svc: Service) => {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('serviceId', svc.id)
    // Lane origen: driverId o __unassigned__
    const laneKey = svc.assignment?.driverId ?? '__unassigned__'
    setDraggingId(svc.id)
    setSourceLaneKey(laneKey)
  }, [])

  const handleDragEnd = useCallback(() => {
    setDraggingId(null)
    setSourceLaneKey(null)
    setDragOverLaneKey(null)
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent, laneKey: string) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOverLaneKey(laneKey)
  }, [])

  const handleDragLeave = useCallback(() => {
    setDragOverLaneKey(null)
  }, [])

  const handleDrop = useCallback(async (e: React.DragEvent, targetLaneKey: string) => {
    e.preventDefault()
    setDragOverLaneKey(null)

    const serviceId = e.dataTransfer.getData('serviceId')
    if (!serviceId || targetLaneKey === sourceLaneKey || targetLaneKey === '__unassigned__') {
      setDraggingId(null)
      setSourceLaneKey(null)
      return
    }

    const svc = allServices.find(s => s.id === serviceId)
    if (!svc) { setDraggingId(null); setSourceLaneKey(null); return }

    const newDriverId = targetLaneKey // es un driverId real

    if (svc.assignment?.vehicleId) {
      // Reasignación silenciosa: mismo vehículo, nuevo conductor
      try {
        await assignMutation.mutateAsync({
          serviceId: svc.id,
          vehicleId: svc.assignment.vehicleId,
          driverId:  newDriverId,
        })
      } catch {
        // error visible en consola; podríamos mostrar un toast
      }
    } else {
      // Sin vehículo → abrir QuickAssignModal con el servicio
      setQuickAssignTarget(svc)
    }

    setDraggingId(null)
    setSourceLaneKey(null)
  }, [allServices, assignMutation, sourceLaneKey])

  // ── UI helpers ─────────────────────────────────────────────────────────────
  const nowX       = timeToX(now)
  const nowVisible = nowX >= 0 && nowX <= TOTAL_W
  const isToday    = selectedDate.toDateString() === new Date().toDateString()
  const dateLabel  = selectedDate.toLocaleDateString('es-ES', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  })

  function goDay(delta: number) {
    const d = new Date(selectedDate)
    d.setDate(d.getDate() + delta)
    setSelectedDate(d)
  }

  return (
    <Tooltip.Provider>
      <div className="flex flex-1 flex-col overflow-hidden">

        {/* ── Toolbar ─────────────────────────────────────── */}
        <div className="flex h-11 shrink-0 items-center gap-2 border-b border-line bg-bg-elev px-4">
          <span className="text-md font-semibold text-text">Planning</span>
          <span className="mx-1 h-4 w-px shrink-0 bg-line" />

          <button
            onClick={() => goDay(-1)}
            className="grid h-[26px] w-[26px] place-items-center rounded-xs border border-line bg-bg-elev text-text-muted transition-colors hover:bg-bg-hover hover:text-text"
          >
            <ChevronLeft size={13} />
          </button>

          <label
            className={cn(
              'inline-flex h-[26px] cursor-pointer items-center gap-1.5 rounded-sm border px-2 text-xs transition-colors',
              isToday
                ? 'border-accent bg-accent-soft font-medium text-accent-text'
                : 'border-line bg-bg-elev text-text hover:bg-bg-hover',
            )}
          >
            <Calendar size={11} />
            {dateLabel}
            <input
              type="date"
              value={selectedDate.toISOString().split('T')[0]}
              onChange={(e) => {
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
            className="grid h-[26px] w-[26px] place-items-center rounded-xs border border-line bg-bg-elev text-text-muted transition-colors hover:bg-bg-hover hover:text-text"
          >
            <ChevronRight size={13} />
          </button>

          {!isToday && (
            <button
              onClick={() => setSelectedDate(new Date())}
              className="inline-flex h-[26px] items-center gap-1 rounded-xs border border-transparent px-2 text-xs text-text-muted transition-colors hover:bg-bg-hover hover:text-text"
            >
              <Clock size={11} />
              Hoy
            </button>
          )}

          <div className="flex-1" />

          {/* Leyenda */}
          <div className="flex items-center gap-3 text-2xs text-text-dim">
            {[
              { bg: 'var(--ok-soft)',     border: 'var(--ok)',     label: 'En curso'    },
              { bg: 'var(--accent-soft)', border: 'var(--accent)', label: 'Asignado'    },
              { bg: 'var(--warn-soft)',   border: 'var(--warn)',   label: 'En riesgo'   },
              { bg: 'var(--crit-soft)',   border: 'var(--crit)',   label: 'Incidencia'  },
              { bg: 'var(--violet-soft)', border: 'var(--violet)', label: 'Sin asignar' },
            ].map(({ bg, border, label }) => (
              <span key={label} className="flex items-center gap-1">
                <span className="h-2 w-3 rounded-xs border" style={{ background: bg, borderColor: border }} />
                {label}
              </span>
            ))}
            <span className="flex items-center gap-1 text-text-dim">
              · Arrastra para reasignar
            </span>
          </div>
        </div>

        {/* ── Gantt ──────────────────────────────────────── */}
        <div className="relative flex flex-1 overflow-hidden">
          {isPending ? (
            <div className="flex flex-1 items-center justify-center">
              <p className="text-base text-text-muted">Cargando…</p>
            </div>
          ) : lanes.length === 0 ? (
            <div className="flex flex-1 items-center justify-center">
              <p className="text-base text-text-muted">No hay servicios para este día.</p>
            </div>
          ) : (
            <div ref={scrollRef} className="flex-1 overflow-auto">
              <div style={{ width: LABEL_W + TOTAL_W, minWidth: LABEL_W + TOTAL_W }}>

                {/* Header de horas (sticky top) */}
                <div
                  className="sticky top-0 z-30 flex border-b border-line bg-bg-sunken"
                  style={{ height: 28 }}
                >
                  <div
                    className="sticky left-0 z-40 shrink-0 border-r border-line bg-bg-sunken"
                    style={{ width: LABEL_W }}
                  />
                  <div className="relative shrink-0" style={{ width: TOTAL_W }}>
                    {HOURS.map((h) => (
                      <div
                        key={h}
                        className="absolute top-0 flex flex-col items-start"
                        style={{ left: (h - START_HOUR) * 60 * PX_PER_MIN }}
                      >
                        <div className="h-full w-px bg-line" />
                        <span className="pl-1 font-mono text-2xs tabular-nums text-text-dim">
                          {String(h).padStart(2, '0')}:00
                        </span>
                      </div>
                    ))}
                    {nowVisible && isToday && (
                      <div
                        className="absolute top-0 bottom-0 z-10 w-[2px] bg-crit"
                        style={{ left: nowX }}
                      >
                        <span
                          className="absolute left-1 top-1 whitespace-nowrap rounded-xs bg-crit px-1 font-mono text-[9px] font-semibold text-white"
                        >
                          {now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Lanes */}
                {lanes.map((lane, i) => (
                  <GanttLane
                    key={lane.key}
                    laneKey={lane.key}
                    label={lane.label}
                    sublabel={lane.sublabel}
                    services={lane.services}
                    gaps={lane.gaps}
                    now={now}
                    isLast={i === lanes.length - 1}
                    isUnassigned={lane.isUnassigned}
                    isDragOver={dragOverLaneKey === lane.key}
                    isDragging={draggingId !== null}
                    draggingId={draggingId}
                    onLabelClick={lane.isUnassigned ? undefined : () => setSelectedDriverId(lane.key)}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Panel de jornada del conductor — fuera del scroll, se queda fijo */}
          {selectedDriverId && (
            <DriverDayPanel
              driverId={selectedDriverId}
              driverMap={driverMap}
              services={allServices.filter(s => s.assignment?.driverId === selectedDriverId)}
              now={now}
              onClose={() => setSelectedDriverId(null)}
            />
          )}
        </div>
      </div>

      {/* Modal para servicios sin vehículo */}
      {quickAssignTarget && (
        <QuickAssignModal
          open={!!quickAssignTarget}
          onOpenChange={(open) => { if (!open) setQuickAssignTarget(null) }}
          service={quickAssignTarget}
        />
      )}
    </Tooltip.Provider>
  )
}
