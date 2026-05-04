'use client'

import { useEffect } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { cn } from '@/shared/utils/cn'
import { Button } from '@/shared/components/ui/Button'
import { Textarea } from '@/shared/components/ui/Input'
import { useCreateIncident } from '../hooks/useIncidents'
import { useServices } from '@/features/services/hooks/useServices'
import { useDrivers } from '@/features/drivers/hooks/useDrivers'
import { useVehicles } from '@/features/vehicles/hooks/useVehicles'
import { incidentFormSchema } from '../schemas/incident.schema'
import { INCIDENT_TYPES, INCIDENT_SEVERITIES } from '@/domain/incidents/incident.types'
import type { IncidentFormValues } from '../schemas/incident.schema'

const INCIDENT_TYPE_LABELS: Record<typeof INCIDENT_TYPES[number], string> = {
  no_show:   'No-show',
  accident:  'Accidente',
  breakdown: 'Avería',
  delay:     'Retraso',
  complaint: 'Reclamación',
  other:     'Otro',
}

const SEVERITY_LABELS: Record<typeof INCIDENT_SEVERITIES[number], string> = {
  low:      'Baja',
  medium:   'Media',
  high:     'Alta',
  critical: 'Crítica',
}

const SELECT_BASE =
  'h-[30px] w-full rounded-sm border bg-bg-elev px-2 text-base text-text focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent'

interface IncidentFormModalProps {
  open:         boolean
  onOpenChange: (open: boolean) => void
  serviceId?:   string
  driverId?:    string
  vehicleId?:   string
}

export function IncidentFormModal({
  open,
  onOpenChange,
  serviceId:  prefillServiceId,
  driverId:   prefillDriverId,
  vehicleId:  prefillVehicleId,
}: IncidentFormModalProps) {
  const createMutation = useCreateIncident()

  const { data: services = [] } = useServices({ date: new Date() })
  const { data: drivers  = [] } = useDrivers()
  const { data: vehicles = [] } = useVehicles()

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<IncidentFormValues>({
    resolver:      zodResolver(incidentFormSchema),
    defaultValues: {
      serviceId:   prefillServiceId ?? '',
      driverId:    prefillDriverId  ?? '',
      vehicleId:   prefillVehicleId ?? '',
      type:        'delay',
      severity:    'low',
      description: '',
    },
  })

  useEffect(() => {
    if (open) {
      reset({
        serviceId:   prefillServiceId ?? '',
        driverId:    prefillDriverId  ?? '',
        vehicleId:   prefillVehicleId ?? '',
        type:        'delay',
        severity:    'low',
        description: '',
      })
    }
  }, [open, prefillServiceId, prefillDriverId, prefillVehicleId, reset])

  async function onSubmit(values: IncidentFormValues) {
    await createMutation.mutateAsync(values)
    onOpenChange(false)
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-md border border-line bg-bg-elev p-5 shadow-2">
          <Dialog.Title className="text-md font-semibold text-text">Nueva incidencia</Dialog.Title>
          <Dialog.Description className="mt-0.5 text-base text-text-muted">
            Registra un problema ocurrido en un servicio.
          </Dialog.Description>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-4 flex flex-col gap-3">
            {/* Servicio */}
            <Field label="Servicio" error={errors.serviceId?.message}>
              {prefillServiceId ? (
                <input type="hidden" {...register('serviceId')} />
              ) : (
                <Controller
                  name="serviceId"
                  control={control}
                  render={({ field }) => (
                    <select
                      {...field}
                      className={cn(SELECT_BASE, errors.serviceId ? 'border-crit' : 'border-line')}
                    >
                      <option value="">Selecciona un servicio de hoy…</option>
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.code} — {s.origin} → {s.destination}
                        </option>
                      ))}
                    </select>
                  )}
                />
              )}
            </Field>

            {/* Tipo y severidad */}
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
                      {INCIDENT_TYPES.map((t) => (
                        <option key={t} value={t}>{INCIDENT_TYPE_LABELS[t]}</option>
                      ))}
                    </select>
                  )}
                />
              </Field>
              <Field label="Severidad" error={errors.severity?.message}>
                <Controller
                  name="severity"
                  control={control}
                  render={({ field }) => (
                    <select
                      {...field}
                      className={cn(SELECT_BASE, errors.severity ? 'border-crit' : 'border-line')}
                    >
                      {INCIDENT_SEVERITIES.map((s) => (
                        <option key={s} value={s}>{SEVERITY_LABELS[s]}</option>
                      ))}
                    </select>
                  )}
                />
              </Field>
            </div>

            {/* Conductor y vehículo (opcionales) */}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Conductor (opcional)" error={errors.driverId?.message}>
                <Controller
                  name="driverId"
                  control={control}
                  render={({ field }) => (
                    <select
                      {...field}
                      className={cn(SELECT_BASE, errors.driverId ? 'border-crit' : 'border-line')}
                    >
                      <option value="">Sin conductor</option>
                      {drivers.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.firstName} {d.lastName}
                        </option>
                      ))}
                    </select>
                  )}
                />
              </Field>
              <Field label="Vehículo (opcional)" error={errors.vehicleId?.message}>
                <Controller
                  name="vehicleId"
                  control={control}
                  render={({ field }) => (
                    <select
                      {...field}
                      className={cn(SELECT_BASE, errors.vehicleId ? 'border-crit' : 'border-line')}
                    >
                      <option value="">Sin vehículo</option>
                      {vehicles.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.plate} · {v.name}
                        </option>
                      ))}
                    </select>
                  )}
                />
              </Field>
            </div>

            {/* Descripción */}
            <Field label="Descripción" error={errors.description?.message}>
              <Textarea
                {...register('description')}
                placeholder="Describe qué ocurrió, cómo afectó al servicio y cualquier acción tomada…"
                className="min-h-[90px]"
                error={Boolean(errors.description)}
              />
            </Field>

            <div className="mt-1 flex justify-end gap-2">
              <Dialog.Close asChild>
                <Button variant="ghost" size="sm" type="button">Cancelar</Button>
              </Dialog.Close>
              <Button variant="danger" size="sm" type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Registrando…' : 'Registrar incidencia'}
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
