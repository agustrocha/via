'use client'

import { useMemo, useState } from 'react'
import { PageHeader } from '@/shared/components/layout/PageHeader'
import { Button } from '@/shared/components/ui/Button'
import { Badge } from '@/shared/components/ui/Badge'
import { EmptyState } from '@/shared/components/layout/EmptyState'
import { ConfirmDialog } from '@/shared/components/feedback/ConfirmDialog'
import { VehicleModal } from '@/features/vehicles/components/VehicleModal'
import { useVehicles, useDeleteVehicle } from '@/features/vehicles/hooks/useVehicles'
import { useDrivers } from '@/features/drivers/hooks/useDrivers'
import { useServices } from '@/features/services/hooks/useServices'
import { Plus, Pencil, Bus } from 'lucide-react'
import { formatTime } from '@/shared/utils/format'
import type { Vehicle } from '@/domain/vehicles/vehicle.types'
import type { Driver } from '@/domain/drivers/driver.types'
import type { Tone } from '@/shared/types/common.types'

const STATUS_TONE: Record<Vehicle['status'], Tone> = {
  available:   'ok',
  assigned:    'info',
  unavailable: 'neutral',
  maintenance: 'warn',
}

const STATUS_LABEL: Record<Vehicle['status'], string> = {
  available:   'Disponible',
  assigned:    'Asignado',
  unavailable: 'No disponible',
  maintenance: 'Mantenimiento',
}

const TYPE_LABEL: Record<Vehicle['type'], string> = {
  sedan:   'Turismo',
  van:     'Furgoneta',
  minibus: 'Minibús',
  bus:     'Autobús',
  other:   'Otro',
}

export default function VehiclesPage() {
  const { data: vehicles = [], isPending } = useVehicles()
  const { data: drivers  = [] }            = useDrivers()
  const { data: services = [] }            = useServices({ date: new Date() })
  const deleteMutation                     = useDeleteVehicle()

  const [modalOpen, setModalOpen]     = useState(false)
  const [editVehicle, setEditVehicle] = useState<Vehicle | undefined>(undefined)
  const [deleteId, setDeleteId]       = useState<string | null>(null)

  const driverMap = useMemo(
    () => Object.fromEntries((drivers as Driver[]).map((d) => [d.id, d])),
    [drivers],
  )

  // Estadísticas por vehículo: servicios de hoy + conductor asignado + servicio activo
  const vehicleStats = useMemo(() => {
    const now = new Date()
    const stats = new Map<string, {
      count:         number
      activeService: { code: string; pickupDateTime: Date } | null
      nextService:   { code: string; pickupDateTime: Date } | null
      driverName:    string | null
    }>()

    for (const svc of services) {
      const vid = svc.assignment?.vehicleId
      if (!vid) continue

      const current = stats.get(vid) ?? { count: 0, activeService: null, nextService: null, driverName: null }
      current.count++

      const isActive = ['on_the_way', 'arrived_pickup', 'passenger_on_board'].includes(svc.status)
      const isUpcoming = svc.pickupDateTime > now && svc.status !== 'cancelled' && svc.status !== 'completed'

      if (isActive) {
        current.activeService = { code: svc.code, pickupDateTime: svc.pickupDateTime }
      }
      if (isUpcoming && (!current.nextService || svc.pickupDateTime < current.nextService.pickupDateTime)) {
        current.nextService = { code: svc.code, pickupDateTime: svc.pickupDateTime }
      }
      if (svc.assignment?.driverId) {
        const d = driverMap[svc.assignment.driverId]
        if (d) current.driverName = `${d.firstName} ${d.lastName}`
      }

      stats.set(vid, current)
    }
    return stats
  }, [services, driverMap])

  function openCreate() {
    setEditVehicle(undefined)
    setModalOpen(true)
  }

  function openEdit(vehicle: Vehicle) {
    setEditVehicle(vehicle)
    setModalOpen(true)
  }

  if (isPending) {
    return <div className="flex h-full items-center justify-center"><p className="text-text-muted text-base">Cargando…</p></div>
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <PageHeader
        title="Vehículos"
        description={`${vehicles.length} vehículo${vehicles.length !== 1 ? 's' : ''}`}
        actions={
          <Button variant="primary" size="sm" onClick={openCreate}>
            <Plus size={13} />
            Nuevo vehículo
          </Button>
        }
      />

      <div className="flex-1 overflow-auto">
        {vehicles.length === 0 ? (
          <EmptyState
            icon={<Bus size={40} />}
            title="No hay vehículos"
            description="Añade el primer vehículo de la flota con el botón superior."
          />
        ) : (
          <table className="w-full border-collapse text-base">
            <thead>
              <tr>
                {['Matrícula', 'Modelo', 'Tipo', 'Plazas', 'Estado', 'Servicios', 'Conductor', 'Próximo servicio', 'Acciones'].map((h) => (
                  <th key={h} className="border-b border-line bg-bg-sunken px-3 py-1.5 text-left text-xs font-medium uppercase tracking-widest text-text-muted">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(vehicles as Vehicle[]).map((v) => {
                const stats = vehicleStats.get(v.id)
                const todayCount   = stats?.count ?? 0
                const activeService = stats?.activeService ?? null
                const nextService   = stats?.nextService   ?? null
                const driverName    = stats?.driverName    ?? null

                return (
                  <tr key={v.id} className="border-b border-line hover:bg-bg-hover">
                    <td className="px-3 h-row font-mono text-xs font-medium text-text">{v.plate}</td>
                    <td className="px-3 h-row text-text">{v.name}</td>
                    <td className="px-3 h-row text-text-muted">{TYPE_LABEL[v.type]}</td>
                    <td className="px-3 h-row text-center font-mono text-xs tabular-nums text-text-muted">{v.capacity}</td>

                    {/* Estado */}
                    <td className="px-3 h-row">
                      {activeService ? (
                        <Badge tone="ok" dot>En servicio</Badge>
                      ) : (
                        <Badge tone={STATUS_TONE[v.status]} dot>{STATUS_LABEL[v.status]}</Badge>
                      )}
                    </td>

                    {/* Servicios hoy */}
                    <td className="px-3 h-row text-center font-mono text-xs tabular-nums">
                      {todayCount > 0 ? (
                        <span className="font-medium text-text">{todayCount}</span>
                      ) : (
                        <span className="text-text-dim">—</span>
                      )}
                    </td>

                    {/* Conductor hoy */}
                    <td className="px-3 h-row text-base text-text-muted">
                      {driverName ?? <span className="text-text-dim">—</span>}
                    </td>

                    {/* Próximo servicio */}
                    <td className="px-3 h-row text-base">
                      {activeService ? (
                        <span className="font-medium text-ok-text">
                          {activeService.code} · {formatTime(activeService.pickupDateTime)}
                        </span>
                      ) : nextService ? (
                        <span className="text-text-muted">
                          {nextService.code} · {formatTime(nextService.pickupDateTime)}
                        </span>
                      ) : (
                        <span className="text-text-dim">Sin servicios</span>
                      )}
                    </td>

                    {/* Acciones */}
                    <td className="px-3 h-row">
                      <div className="flex items-center gap-1.5">
                        <Button variant="default" size="sm" onClick={() => openEdit(v)}>
                          <Pencil size={11} />
                          Editar
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => setDeleteId(v.id)}>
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

      <VehicleModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        {...(editVehicle ? { vehicle: editVehicle } : {})}
      />

      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => { if (!open) setDeleteId(null) }}
        title="Eliminar vehículo"
        description="¿Confirmas que quieres eliminar este vehículo? Esta acción no se puede deshacer."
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
