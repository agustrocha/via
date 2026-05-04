'use client'

import { useMemo, useState } from 'react'
import { PageHeader } from '@/shared/components/layout/PageHeader'
import { Button } from '@/shared/components/ui/Button'
import { Badge } from '@/shared/components/ui/Badge'
import { EmptyState } from '@/shared/components/layout/EmptyState'
import { ConfirmDialog } from '@/shared/components/feedback/ConfirmDialog'
import { DriverModal } from '@/features/drivers/components/DriverModal'
import { useDrivers, useDeleteDriver } from '@/features/drivers/hooks/useDrivers'
import { useVehicles } from '@/features/vehicles/hooks/useVehicles'
import { useServices } from '@/features/services/hooks/useServices'
import { driverFullName } from '@/domain/drivers/driver.types'
import { formatTime } from '@/shared/utils/format'
import { Plus, Pencil, Users } from 'lucide-react'
import type { Driver } from '@/domain/drivers/driver.types'
import type { Vehicle } from '@/domain/vehicles/vehicle.types'
import type { Tone } from '@/shared/types/common.types'

const ACTIVE_STATUSES = ['on_the_way', 'arrived_pickup', 'passenger_on_board'] as const

type OperationalStatus = 'on_service' | 'assigned' | 'available' | 'unavailable' | 'inactive'

const STATUS_TONE: Record<OperationalStatus, Tone> = {
  on_service:  'info',
  assigned:    'ok',
  available:   'neutral',
  unavailable: 'neutral',
  inactive:    'neutral',
}

const STATUS_LABEL: Record<OperationalStatus, string> = {
  on_service:  'En servicio',
  assigned:    'Asignado',
  available:   'Sin servicios',
  unavailable: 'No disponible',
  inactive:    'Inactivo',
}

export default function DriversPage() {
  const { data: drivers  = [], isPending } = useDrivers()
  const { data: vehicles = [] }            = useVehicles()
  const { data: services = [] }            = useServices({ date: new Date() })
  const deleteMutation                     = useDeleteDriver()

  const [modalOpen, setModalOpen]   = useState(false)
  const [editDriver, setEditDriver] = useState<Driver | undefined>(undefined)
  const [deleteId, setDeleteId]     = useState<string | null>(null)

  const vehicleMap = useMemo(
    () => Object.fromEntries((vehicles as Vehicle[]).map((v) => [v.id, v])),
    [vehicles],
  )

  // Estado operativo derivado de los servicios de hoy
  const driverStats = useMemo(() => {
    const now = new Date()
    const stats = new Map<string, {
      operationalStatus: OperationalStatus
      count:             number
      vehicleName:       string | null
      vehiclePlate:      string | null
      nextService:       { code: string; pickupDateTime: Date } | null
    }>()

    for (const svc of services) {
      const did = svc.assignment?.driverId
      if (!did) continue

      const current = stats.get(did) ?? {
        operationalStatus: 'available' as OperationalStatus,
        count:             0,
        vehicleName:       null,
        vehiclePlate:      null,
        nextService:       null,
      }
      current.count++

      const isActive = (ACTIVE_STATUSES as readonly string[]).includes(svc.status)
      const isUpcoming = svc.pickupDateTime > now && svc.status !== 'cancelled' && svc.status !== 'completed'

      if (isActive) {
        current.operationalStatus = 'on_service'
      } else if (current.operationalStatus !== 'on_service') {
        current.operationalStatus = 'assigned'
      }

      if (isUpcoming && (!current.nextService || svc.pickupDateTime < current.nextService.pickupDateTime)) {
        current.nextService = { code: svc.code, pickupDateTime: svc.pickupDateTime }
      }

      if (svc.assignment?.vehicleId) {
        const v = vehicleMap[svc.assignment.vehicleId]
        if (v) {
          current.vehicleName  = v.name
          current.vehiclePlate = v.plate
        }
      }

      stats.set(did, current)
    }
    return stats
  }, [services, vehicleMap])

  function openCreate() {
    setEditDriver(undefined)
    setModalOpen(true)
  }

  function openEdit(driver: Driver) {
    setEditDriver(driver)
    setModalOpen(true)
  }

  if (isPending) {
    return <div className="flex h-full items-center justify-center"><p className="text-text-muted text-base">Cargando…</p></div>
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <PageHeader
        title="Conductores"
        description={`${drivers.length} conductor${drivers.length !== 1 ? 'es' : ''}`}
        actions={
          <Button variant="primary" size="sm" onClick={openCreate}>
            <Plus size={13} />
            Nuevo conductor
          </Button>
        }
      />

      <div className="flex-1 overflow-auto">
        {drivers.length === 0 ? (
          <EmptyState
            icon={<Users size={40} />}
            title="No hay conductores"
            description="Añade el primer conductor con el botón superior."
          />
        ) : (
          <table className="w-full border-collapse text-base">
            <thead>
              <tr>
                {['Nombre', 'Teléfono', 'Email', 'Estado', 'Servicios', 'Vehículo', 'Próximo servicio', 'Acciones'].map((h) => (
                  <th key={h} className="border-b border-line bg-bg-sunken px-3 py-1.5 text-left text-xs font-medium uppercase tracking-widest text-text-muted">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(drivers as Driver[]).map((d) => {
                const stats = driverStats.get(d.id)

                // Respetar estados administrativos de la BD
                const isAdminStatus = d.status === 'inactive' || d.status === 'unavailable'
                const opStatus: OperationalStatus = isAdminStatus
                  ? (d.status as OperationalStatus)
                  : (stats?.operationalStatus ?? 'available')

                const todayCount  = stats?.count ?? 0
                const vehicleName  = stats?.vehicleName  ?? null
                const vehiclePlate = stats?.vehiclePlate ?? null
                const nextService  = stats?.nextService  ?? null

                return (
                  <tr key={d.id} className="border-b border-line hover:bg-bg-hover">
                    <td className="px-3 h-row font-medium text-text">{driverFullName(d)}</td>
                    <td className="px-3 h-row font-mono text-xs text-text-muted">{d.phone ?? '—'}</td>
                    <td className="px-3 h-row text-text-muted">{d.email ?? '—'}</td>

                    {/* Estado derivado de servicios reales */}
                    <td className="px-3 h-row">
                      <Badge tone={STATUS_TONE[opStatus]} dot>
                        {STATUS_LABEL[opStatus]}
                      </Badge>
                    </td>

                    {/* Servicios hoy */}
                    <td className="px-3 h-row text-center font-mono text-xs tabular-nums">
                      {todayCount > 0
                        ? <span className="font-medium text-text">{todayCount}</span>
                        : <span className="text-text-dim">—</span>}
                    </td>

                    {/* Vehículo asignado hoy */}
                    <td className="px-3 h-row text-base">
                      {vehiclePlate
                        ? <span className="font-mono text-xs text-text">{vehiclePlate}<span className="ml-1.5 font-sans text-text-dim">{vehicleName}</span></span>
                        : <span className="text-text-dim">—</span>}
                    </td>

                    {/* Próximo servicio */}
                    <td className="px-3 h-row text-base">
                      {opStatus === 'on_service'
                        ? <span className="font-medium text-info-text">En curso ahora</span>
                        : nextService
                        ? <span className="text-text-muted">{nextService.code} · {formatTime(nextService.pickupDateTime)}</span>
                        : <span className="text-text-dim">—</span>}
                    </td>

                    <td className="px-3 h-row">
                      <div className="flex items-center gap-1.5">
                        <Button variant="default" size="sm" onClick={() => openEdit(d)}>
                          <Pencil size={11} />
                          Editar
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => setDeleteId(d.id)}>
                          Eliminar
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      <DriverModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        {...(editDriver ? { driver: editDriver } : {})}
      />

      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => { if (!open) setDeleteId(null) }}
        title="Eliminar conductor"
        description="¿Confirmas que quieres eliminar este conductor? Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        variant="danger"
        onConfirm={() => {
          if (deleteId) deleteMutation.mutate(deleteId, { onSuccess: () => setDeleteId(null) })
        }}
        loading={deleteMutation.isPending}
      />
    </div>
  )
}
