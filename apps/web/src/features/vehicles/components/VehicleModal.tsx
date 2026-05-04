'use client'

import { useEffect } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { cn } from '@/shared/utils/cn'
import { Button } from '@/shared/components/ui/Button'
import { Input } from '@/shared/components/ui/Input'
import { useCreateVehicle, useUpdateVehicle } from '../hooks/useVehicles'
import { vehicleFormSchema } from '../schemas/vehicle.schema'
import { VEHICLE_TYPES } from '@/domain/vehicles/vehicle.types'
import type { VehicleFormValues } from '../schemas/vehicle.schema'
import type { VehicleType, Vehicle } from '@/domain/vehicles/vehicle.types'

const TYPE_LABELS: Record<VehicleType, string> = {
  sedan:   'Turismo',
  van:     'Furgoneta',
  minibus: 'Minibús',
  bus:     'Autobús',
  other:   'Otro',
}

const SELECT_BASE =
  'h-[30px] w-full rounded-sm border bg-bg-elev px-2 text-base text-text focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent'

interface VehicleModalProps {
  open:         boolean
  onOpenChange: (open: boolean) => void
  vehicle?:     Vehicle
}

export function VehicleModal({ open, onOpenChange, vehicle }: VehicleModalProps) {
  const isEdit         = Boolean(vehicle)
  const createMutation = useCreateVehicle()
  const updateMutation = useUpdateVehicle(vehicle?.id ?? '')

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<VehicleFormValues>({
    resolver:      zodResolver(vehicleFormSchema),
    defaultValues: { plate: '', name: '', type: 'sedan', capacity: 4, provider: '', externalProviderId: '' },
  })

  useEffect(() => {
    if (open) {
      reset(vehicle
        ? {
            plate:              vehicle.plate,
            name:               vehicle.name,
            type:               vehicle.type,
            capacity:           vehicle.capacity,
            provider:           vehicle.provider ?? '',
            externalProviderId: vehicle.externalProviderId ?? '',
          }
        : { plate: '', name: '', type: 'sedan', capacity: 4, provider: '', externalProviderId: '' },
      )
    }
  }, [open, vehicle, reset])

  async function onSubmit(values: VehicleFormValues) {
    if (isEdit) {
      await updateMutation.mutateAsync(values)
    } else {
      await createMutation.mutateAsync(values)
    }
    onOpenChange(false)
  }

  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-md border border-line bg-bg-elev p-5 shadow-2">
          <Dialog.Title className="text-md font-semibold text-text">
            {isEdit ? 'Editar vehículo' : 'Nuevo vehículo'}
          </Dialog.Title>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-4 flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Matrícula" error={errors.plate?.message}>
                <Input
                  {...register('plate')}
                  placeholder="1234 ABC"
                  className="uppercase"
                  error={Boolean(errors.plate)}
                />
              </Field>
              <Field label="Nombre / Modelo" error={errors.name?.message}>
                <Input {...register('name')} placeholder="Mercedes Vito" error={Boolean(errors.name)} />
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Tipo" error={errors.type?.message}>
                <Controller
                  name="type"
                  control={control}
                  render={({ field }) => (
                    <select
                      {...field}
                      className={cn(SELECT_BASE, errors.type ? 'border-crit' : 'border-line')}
                    >
                      {VEHICLE_TYPES.map((t) => (
                        <option key={t} value={t}>{TYPE_LABELS[t]}</option>
                      ))}
                    </select>
                  )}
                />
              </Field>
              <Field label="Plazas" error={errors.capacity?.message}>
                <Input
                  {...register('capacity', { valueAsNumber: true })}
                  type="number"
                  min={1}
                  max={100}
                  placeholder="4"
                  error={Boolean(errors.capacity)}
                />
              </Field>
            </div>

            <Field label="Proveedor (opcional)" error={errors.provider?.message}>
              <Input {...register('provider')} placeholder="ej. Webfleet" error={Boolean(errors.provider)} />
            </Field>

            <div className="mt-2 flex justify-end gap-2">
              <Dialog.Close asChild>
                <Button variant="ghost" size="sm" type="button">Cancelar</Button>
              </Dialog.Close>
              <Button variant="primary" size="sm" type="submit" disabled={isPending}>
                {isPending ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear vehículo'}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Field({ label, error, children }: { label: string; error?: string | undefined; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-text-muted">{label}</label>
      {children}
      {error && <p className="text-xs text-crit-text">{error}</p>}
    </div>
  )
}
