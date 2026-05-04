'use client'

import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { Button } from '@/shared/components/ui/Button'
import { AssignmentConflictAlert } from './AssignmentConflictAlert'
import { useAssignService } from '../hooks/useAssignService'
import { useVehicles } from '@/features/vehicles/hooks/useVehicles'
import { useDrivers } from '@/features/drivers/hooks/useDrivers'
import { detectAssignmentConflicts } from '@/domain/assignments/assignment-rules'
import type { Service } from '@/domain/services/service.types'
import type { Vehicle } from '@/domain/vehicles/vehicle.types'
import type { Driver } from '@/domain/drivers/driver.types'
import type { AssignmentConflict } from '@/domain/assignments/assignment-rules'

interface QuickAssignModalProps {
  open:         boolean
  onOpenChange: (open: boolean) => void
  service:      Service
}

export function QuickAssignModal({ open, onOpenChange, service }: QuickAssignModalProps) {
  const [vehicleId, setVehicleId] = useState('')
  const [driverId,  setDriverId]  = useState('')

  const { data: vehicles = [] } = useVehicles({ status: 'available' })
  const { data: drivers  = [] } = useDrivers({ status: 'available' })
  const assignMutation          = useAssignService()

  const selectedVehicle = vehicles.find((v) => v.id === vehicleId) as Vehicle | undefined
  const selectedDriver  = drivers.find((d)  => d.id === driverId)  as Driver  | undefined

  const conflicts: AssignmentConflict[] =
    selectedVehicle && selectedDriver
      ? detectAssignmentConflicts(service, selectedDriver, selectedVehicle, [])
      : []

  async function handleConfirm() {
    if (!vehicleId || !driverId || conflicts.length > 0) return
    await assignMutation.mutateAsync({ serviceId: service.id, vehicleId, driverId })
    onOpenChange(false)
  }

  const selectClass = 'h-[30px] w-full rounded-sm border border-line bg-bg-elev px-2 text-base text-text focus:outline-none focus:ring-2 focus:ring-accent'

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2
            rounded-md border border-line bg-bg-elev p-5 shadow-2"
        >
          <Dialog.Title className="text-md font-semibold text-text">
            Asignar a {service.code}
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-base text-text-muted">
            Selecciona conductor y vehículo disponibles.
          </Dialog.Description>

          <div className="mt-4 flex flex-col gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-text-muted">Conductor</label>
              <select value={driverId} onChange={(e) => setDriverId(e.target.value)} className={selectClass}>
                <option value="">Selecciona conductor…</option>
                {drivers.map((d) => (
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
                {vehicles
                  .filter((v) => v.capacity >= service.passengerCount)
                  .map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.plate} · {v.name} ({v.capacity} plazas)
                    </option>
                  ))}
              </select>
            </div>

            {conflicts.length > 0 && (
              <AssignmentConflictAlert conflicts={conflicts} />
            )}
          </div>

          <div className="mt-5 flex items-center justify-end gap-2">
            <Dialog.Close asChild>
              <Button variant="ghost" size="sm">Cancelar</Button>
            </Dialog.Close>
            <Button
              variant="primary"
              size="sm"
              onClick={handleConfirm}
              disabled={!vehicleId || !driverId || conflicts.length > 0 || assignMutation.isPending}
            >
              {assignMutation.isPending ? 'Asignando…' : 'Confirmar asignación'}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
