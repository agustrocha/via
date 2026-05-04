'use client'

import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { Button } from '@/shared/components/ui/Button'
import { AssignmentConflictAlert } from './AssignmentConflictAlert'
import { useAssignService } from '../hooks/useAssignService'
import { useVehicles } from '@/features/vehicles/hooks/useVehicles'
import { useDrivers } from '@/features/drivers/hooks/useDrivers'
import type { Service } from '@/domain/services/service.types'
import type { Vehicle } from '@/domain/vehicles/vehicle.types'
import type { Driver } from '@/domain/drivers/driver.types'

interface BulkAssignModalProps {
  open:         boolean
  onOpenChange: (open: boolean) => void
  services:     Service[]
  onDone?:      () => void
}

export function BulkAssignModal({ open, onOpenChange, services, onDone }: BulkAssignModalProps) {
  const [vehicleId, setVehicleId] = useState('')
  const [driverId,  setDriverId]  = useState('')
  const [progress,  setProgress]  = useState<number | null>(null)

  const { data: vehicles = [] } = useVehicles({ status: 'available' })
  const { data: drivers  = [] } = useDrivers({ status: 'available' })
  const assignMutation          = useAssignService()

  const maxPax       = Math.max(...services.map(s => s.passengerCount), 0)
  const selectedDriver  = drivers.find((d: Driver)   => d.id === driverId)   as Driver   | undefined
  const selectedVehicle = vehicles.find((v: Vehicle) => v.id === vehicleId)  as Vehicle  | undefined

  const capacityWarning =
    selectedVehicle && selectedVehicle.capacity < maxPax
      ? `El vehículo tiene ${selectedVehicle.capacity} plazas pero hay servicios con hasta ${maxPax} pasajeros.`
      : null

  const canConfirm = vehicleId && driverId && !capacityWarning && progress === null

  async function handleConfirm() {
    if (!canConfirm) return
    setProgress(0)
    for (let i = 0; i < services.length; i++) {
      const svc = services[i]
      if (svc) await assignMutation.mutateAsync({ serviceId: svc.id, vehicleId, driverId })
      setProgress(i + 1)
    }
    setProgress(null)
    setVehicleId('')
    setDriverId('')
    onOpenChange(false)
    onDone?.()
  }

  const selectClass =
    'h-[30px] w-full rounded-sm border border-line bg-bg-elev px-2 text-base text-text focus:outline-none focus:ring-2 focus:ring-accent'

  return (
    <Dialog.Root open={open} onOpenChange={(v) => { if (progress === null) onOpenChange(v) }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2
            rounded-md border border-line bg-bg-elev p-5 shadow-2"
        >
          <Dialog.Title className="text-md font-semibold text-text">
            Asignar lote
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-base text-text-muted">
            Se asignará el mismo conductor y vehículo a{' '}
            <span className="font-semibold text-text">{services.length} servicios</span>.
          </Dialog.Description>

          <div className="mt-4 flex flex-col gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-text-muted">Conductor</label>
              <select value={driverId} onChange={(e) => setDriverId(e.target.value)} className={selectClass}>
                <option value="">Selecciona conductor…</option>
                {(drivers as Driver[]).map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.firstName} {d.lastName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-text-muted">Vehículo</label>
              <select value={vehicleId} onChange={(e) => setVehicleId(e.target.value)} className={selectClass}>
                <option value="">Selecciona vehículo…</option>
                {(vehicles as Vehicle[]).map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.plate} · {v.name} ({v.capacity} plazas)
                  </option>
                ))}
              </select>
            </div>

            {capacityWarning && (
              <p className="rounded-xs border border-warn bg-warn-soft px-3 py-2 text-base text-warn-text">
                {capacityWarning}
              </p>
            )}

            {progress !== null && (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-text-muted">
                  <span>Asignando…</span>
                  <span className="font-mono tabular-nums">{progress}/{services.length}</span>
                </div>
                <div className="h-1 w-full overflow-hidden rounded-full bg-bg-sunken">
                  <div
                    className="h-full bg-accent transition-all duration-200"
                    style={{ width: `${(progress / services.length) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="mt-5 flex items-center justify-end gap-2">
            <Dialog.Close asChild>
              <Button variant="ghost" size="sm" disabled={progress !== null}>Cancelar</Button>
            </Dialog.Close>
            <Button
              variant="primary"
              size="sm"
              onClick={handleConfirm}
              disabled={!canConfirm}
            >
              {progress !== null ? `Asignando ${progress}/${services.length}…` : `Asignar ${services.length} servicios`}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
