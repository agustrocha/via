'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, Edit, Phone, MoreHorizontal, AlertTriangle, ArrowUp, ArrowDown, ArrowUpDown } from 'lucide-react'
import { formatTime } from '@/shared/utils/format'
import { ServiceStatusBadge } from './ServiceStatusBadge'
import { ServiceTypeBadge } from './ServiceTypeBadge'
import { DriverChip } from '@/features/assignments/components/AssignmentChips'
import { VehicleChip } from '@/features/assignments/components/AssignmentChips'
import { EmptyState } from '@/shared/components/layout/EmptyState'
import { getServiceRiskLevel } from '@/domain/services/service-rules'
import { CalendarClock } from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import type { Service } from '@/domain/services/service.types'
import type { Driver } from '@/domain/drivers/driver.types'
import type { Vehicle } from '@/domain/vehicles/vehicle.types'

export type SortColumn = 'time'
export type SortDirection = 'asc' | 'desc'

interface ServiceTableProps {
  services: Service[]
  loading?: boolean
  driverMap?: Record<string, Driver>
  vehicleMap?: Record<string, Vehicle>
  selected?: Set<string>
  onToggleRow?: (id: string) => void
  onToggleAll?: () => void
  onAssignDriver?: (serviceId: string) => void
  onAssignVehicle?: (serviceId: string) => void
  sortColumn?: SortColumn | null
  sortDirection?: SortDirection
  onSort?: (column: SortColumn) => void
}

const TONE_ROW: Record<string, string> = {
  high:   'row-accent-crit',
  medium: 'row-accent-warn',
  low:    'row-accent-warn',
}

const COLUMNS = [
  { label: '',                       className: 'w-[26px]'  },
  { label: 'Hora',                   className: 'w-[60px]'  },
  { label: 'ID',                     className: 'w-[72px]'  },
  { label: 'Tipo',                   className: 'w-[46px]'  },
  { label: 'Recogida → Destino',     className: ''          },
  { label: 'Cliente',                className: 'w-[120px]' },
  { label: 'Pax',                    className: 'w-[36px]'  },
  { label: 'Conductor',              className: 'w-[148px]' },
  { label: 'Vehículo',               className: 'w-[110px]' },
  { label: 'Estado',                 className: 'w-[140px]' },
  { label: '',                       className: 'w-[72px]'  },
]

export function ServiceTable({
  services,
  loading,
  driverMap = {},
  vehicleMap = {},
  selected = new Set(),
  onToggleRow,
  onToggleAll,
  onAssignDriver,
  onAssignVehicle,
  sortColumn,
  sortDirection = 'asc',
  onSort,
}: ServiceTableProps) {
  const router = useRouter()
  const allCheckRef = useRef<HTMLInputElement>(null)

  const allChecked = services.length > 0 && selected.size === services.length
  const someChecked = selected.size > 0 && selected.size < services.length

  useEffect(() => {
    if (allCheckRef.current) {
      allCheckRef.current.indeterminate = someChecked
    }
  }, [someChecked])

  if (loading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <p className="text-base text-text-muted">Cargando servicios…</p>
      </div>
    )
  }

  if (services.length === 0) {
    return (
      <EmptyState
        icon={<CalendarClock size={40} />}
        title="No hay servicios"
        description="No hay servicios que coincidan con los filtros seleccionados."
      />
    )
  }

  const now = new Date()

  return (
    <div className="overflow-auto">
      <table className="w-full border-collapse text-base">
        <thead>
          <tr className="sticky top-0 z-10">
            {/* Checkbox "select all" */}
            <th className="w-[26px] border-b border-line bg-bg-sunken px-2 py-1.5">
              <input
                ref={allCheckRef}
                type="checkbox"
                checked={allChecked}
                onChange={onToggleAll}
                className="h-3.5 w-3.5 cursor-pointer accent-accent"
                aria-label="Seleccionar todos"
              />
            </th>
            {COLUMNS.slice(1).map(({ label, className }) => {
              const isHora = label === 'Hora'
              const isSorted = isHora && sortColumn === 'time'
              const SortIcon = isSorted
                ? sortDirection === 'asc' ? ArrowUp : ArrowDown
                : ArrowUpDown
              return (
                <th
                  key={label}
                  onClick={isHora && onSort ? () => onSort('time') : undefined}
                  className={cn(
                    'border-b border-line bg-bg-sunken px-3 py-1.5 text-left text-2xs font-medium uppercase tracking-widest text-text-muted whitespace-nowrap',
                    className,
                    isHora && onSort && 'cursor-pointer select-none hover:text-text',
                  )}
                >
                  {isHora ? (
                    <span className="inline-flex items-center gap-1">
                      {label}
                      <SortIcon size={9} className={isSorted ? 'text-accent-text' : 'opacity-40'} />
                    </span>
                  ) : label}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {services.map((svc) => {
            const risk      = svc.status === 'incident' ? 'high' : getServiceRiskLevel(svc, now)
            const rowAccent = TONE_ROW[risk] ?? ''
            const isSelected = selected.has(svc.id)
            const driver    = svc.assignment?.driverId  ? (driverMap[svc.assignment.driverId]   ?? null) : null
            const vehicle   = svc.assignment?.vehicleId ? (vehicleMap[svc.assignment.vehicleId] ?? null) : null
            const clientLabel = svc.agencyName || svc.customerName || null

            return (
              <tr
                key={svc.id}
                className={cn(
                  'group cursor-pointer border-b border-line transition-colors hover:bg-bg-hover',
                  rowAccent,
                  isSelected && 'bg-accent-soft/40',
                )}
                onClick={() => router.push(`/services/${svc.id}`)}
              >
                {/* Checkbox */}
                <td className="h-row px-2 py-0" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onToggleRow?.(svc.id)}
                    className="h-3.5 w-3.5 cursor-pointer accent-accent"
                    aria-label={`Seleccionar ${svc.code}`}
                  />
                </td>

                {/* Hora */}
                <td className="h-row px-3 py-0">
                  <span className="font-mono text-xs font-medium tabular-nums text-text">
                    {formatTime(svc.pickupDateTime)}
                  </span>
                </td>

                {/* ID */}
                <td className="h-row px-3 py-0">
                  <Link
                    href={`/services/${svc.id}`}
                    className="font-mono text-xs text-accent-text hover:underline"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {svc.code}
                  </Link>
                </td>

                {/* Tipo */}
                <td className="h-row px-3 py-0">
                  <ServiceTypeBadge type={svc.type} />
                </td>

                {/* Ruta */}
                <td className="h-row max-w-[360px] px-3 py-0">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate text-text">{svc.origin}</span>
                    <ArrowRight size={11} className="shrink-0 text-text-dim" aria-hidden />
                    <span className="truncate text-text-muted">{svc.destination}</span>
                  </div>
                </td>

                {/* Cliente */}
                <td className="h-row px-3 py-0">
                  <span className="truncate text-base text-text-muted">
                    {clientLabel ?? <span className="text-text-dim">—</span>}
                  </span>
                </td>

                {/* Pax */}
                <td className="h-row px-3 py-0 font-mono text-xs tabular-nums text-text-muted">
                  {svc.passengerCount}
                </td>

                {/* Conductor */}
                <td className="h-row px-3 py-0">
                  <DriverChip
                    driver={driver}
                    onAssign={() => onAssignDriver?.(svc.id)}
                  />
                </td>

                {/* Vehículo */}
                <td className="h-row px-3 py-0">
                  <VehicleChip
                    vehicle={vehicle}
                    onAssign={() => onAssignVehicle?.(svc.id)}
                  />
                </td>

                {/* Estado + indicadores */}
                <td className="h-row px-3 py-0">
                  <div className="flex items-center gap-1.5">
                    <ServiceStatusBadge status={svc.status} />
                    {(risk === 'high' || risk === 'medium') && svc.status !== 'incident' && (
                      <AlertTriangle
                        size={12}
                        className="shrink-0 text-warn-text"
                        aria-label="Servicio en riesgo"
                      />
                    )}
                  </div>
                </td>

                {/* Acciones hover */}
                <td className="h-row px-2 py-0">
                  <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                    <Link
                      href={`/services/${svc.id}/edit`}
                      onClick={(e) => e.stopPropagation()}
                      className="grid h-6 w-6 place-items-center rounded-xs border border-transparent text-text-muted transition-colors hover:border-line hover:bg-bg-elev hover:text-text"
                      title="Editar"
                    >
                      <Edit size={11} />
                    </Link>
                    {svc.customerName && (
                      <button
                        onClick={(e) => e.stopPropagation()}
                        className="grid h-6 w-6 place-items-center rounded-xs border border-transparent text-text-muted transition-colors hover:border-line hover:bg-bg-elev hover:text-text"
                        title="Llamar"
                      >
                        <Phone size={11} />
                      </button>
                    )}
                    <button
                      onClick={(e) => e.stopPropagation()}
                      className="grid h-6 w-6 place-items-center rounded-xs border border-transparent text-text-muted transition-colors hover:border-line hover:bg-bg-elev hover:text-text"
                      title="Más opciones"
                    >
                      <MoreHorizontal size={11} />
                    </button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
