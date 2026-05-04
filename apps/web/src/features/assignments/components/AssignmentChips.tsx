'use client'

import { Plus, Car, Bus } from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import type { Driver } from '@/domain/drivers/driver.types'
import type { Vehicle } from '@/domain/vehicles/vehicle.types'

function chipBase(empty?: boolean) {
  return cn(
    'inline-flex items-center gap-1 rounded-xs border px-1.5 py-0.5 text-[11px] transition-colors',
    empty
      ? 'cursor-pointer border-dashed border-line text-text-dim hover:border-accent hover:text-accent-text'
      : 'border-line bg-bg-elev text-text-muted',
  )
}

interface DriverChipProps {
  driver?: Driver | null
  onAssign?: () => void
}

export function DriverChip({ driver, onAssign }: DriverChipProps) {
  if (!driver) {
    return (
      <span
        className={chipBase(true)}
        onClick={(e) => { e.stopPropagation(); onAssign?.() }}
        role="button"
        tabIndex={0}
      >
        <Plus size={9} />
        Asignar conductor
      </span>
    )
  }

  const initials = `${driver.firstName[0] ?? ''}${driver.lastName[0] ?? ''}`.toUpperCase()
  const shortName = `${driver.firstName} ${driver.lastName[0]}.`

  return (
    <span className={chipBase()}>
      <span className="grid h-[16px] w-[16px] place-items-center rounded-full bg-accent font-mono text-[9px] font-semibold text-white">
        {initials}
      </span>
      {shortName}
    </span>
  )
}

interface VehicleChipProps {
  vehicle?: Vehicle | null
  onAssign?: () => void
}

export function VehicleChip({ vehicle, onAssign }: VehicleChipProps) {
  if (!vehicle) {
    return (
      <span
        className={chipBase(true)}
        onClick={(e) => { e.stopPropagation(); onAssign?.() }}
        role="button"
        tabIndex={0}
      >
        <Plus size={9} />
        Vehículo
      </span>
    )
  }

  const isBus = vehicle.type === 'minibus' || vehicle.type === 'bus'

  return (
    <span className={chipBase()}>
      {isBus ? <Bus size={11} className="text-text-dim" /> : <Car size={11} className="text-text-dim" />}
      <span className="font-mono text-[10.5px]">{vehicle.plate}</span>
    </span>
  )
}
