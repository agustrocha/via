'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { serviceFormSchema, type ServiceFormValues } from '../schemas/service.schema'
import { Input } from '@/shared/components/ui/Input'
import { Button } from '@/shared/components/ui/Button'
import { SERVICE_TYPES } from '@/domain/services/service.types'
import type { Service } from '@/domain/services/service.types'
import type { Driver } from '@/domain/drivers/driver.types'
import type { Vehicle } from '@/domain/vehicles/vehicle.types'

const SERVICE_TYPE_LABELS: Record<string, string> = {
  airport_transfer: 'Transfer aeropuerto',
  private_transfer: 'Transfer privado',
  shuttle:          'Shuttle',
  excursion:        'Excursión',
  school_transport: 'Transporte escolar',
  other:            'Otro',
}

const VEHICLE_TYPE_LABELS: Record<string, string> = {
  sedan:   'Turismo',
  van:     'Furgoneta',
  minibus: 'Minibús',
  bus:     'Autobús',
  other:   'Otro',
}

interface ServiceFormProps {
  defaultValues?: Partial<ServiceFormValues>
  onSubmit:       (values: ServiceFormValues) => void
  loading?:       boolean
  submitLabel?:   string
  drivers?:       Driver[]
  vehicles?:      Vehicle[]
}

function toDateTimeLocal(date: Date | null | undefined): string {
  if (!date) return ''
  const d = new Date(date)
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

export function serviceToFormValues(service: Service): ServiceFormValues {
  return {
    type:                  service.type,
    pickupDateTime:        toDateTimeLocal(service.pickupDateTime),
    estimatedEndDateTime:  toDateTimeLocal(service.estimatedEndDateTime) || undefined,
    origin:                service.origin,
    destination:           service.destination,
    passengerCount:        service.passengerCount,
    flightNumber:          service.flightNumber ?? '',
    agencyName:            service.agencyName ?? '',
    customerName:          service.customerName ?? '',
    notes:                 service.notes ?? '',
    driverId:              service.assignment?.driverId  ?? '',
    vehicleId:             service.assignment?.vehicleId ?? '',
  }
}

const selectCls =
  'h-[30px] w-full rounded-sm border border-line bg-bg-elev px-2 text-base text-text ' +
  'focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent'

export function ServiceForm({
  defaultValues,
  onSubmit,
  loading,
  submitLabel = 'Guardar servicio',
  drivers,
  vehicles,
}: ServiceFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceFormSchema),
    defaultValues: {
      passengerCount: 1,
      driverId:  '',
      vehicleId: '',
      ...defaultValues,
    },
  })

  const label = 'block text-xs font-medium text-text-muted mb-1'
  const err   = 'mt-1 text-xs text-crit-text'

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      {/* Tipo */}
      <div>
        <label className={label}>Tipo de servicio *</label>
        <select
          {...register('type')}
          className={selectCls}
        >
          <option value="">Selecciona un tipo…</option>
          {SERVICE_TYPES.map((t) => (
            <option key={t} value={t}>{SERVICE_TYPE_LABELS[t]}</option>
          ))}
        </select>
        {errors.type && <p className={err}>{errors.type.message}</p>}
      </div>

      {/* Fechas */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={label}>Fecha y hora de recogida *</label>
          <Input type="datetime-local" {...register('pickupDateTime')} error={Boolean(errors.pickupDateTime)} />
          {errors.pickupDateTime && <p className={err}>{errors.pickupDateTime.message}</p>}
        </div>
        <div>
          <label className={label}>Fin estimado</label>
          <Input type="datetime-local" {...register('estimatedEndDateTime')} error={Boolean(errors.estimatedEndDateTime)} />
          {errors.estimatedEndDateTime && <p className={err}>{errors.estimatedEndDateTime.message}</p>}
        </div>
      </div>

      {/* Origen / Destino */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={label}>Origen *</label>
          <Input placeholder="Hotel, aeropuerto, dirección…" {...register('origin')} error={Boolean(errors.origin)} />
          {errors.origin && <p className={err}>{errors.origin.message}</p>}
        </div>
        <div>
          <label className={label}>Destino *</label>
          <Input placeholder="Hotel, aeropuerto, dirección…" {...register('destination')} error={Boolean(errors.destination)} />
          {errors.destination && <p className={err}>{errors.destination.message}</p>}
        </div>
      </div>

      {/* Pax / Vuelo */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={label}>Pasajeros *</label>
          <Input
            type="number"
            min={1}
            {...register('passengerCount', { valueAsNumber: true })}
            error={Boolean(errors.passengerCount)}
          />
          {errors.passengerCount && <p className={err}>{errors.passengerCount.message}</p>}
        </div>
        <div>
          <label className={label}>Número de vuelo</label>
          <Input placeholder="IB3171, LH1146…" {...register('flightNumber')} />
        </div>
      </div>

      {/* Agencia / Cliente */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={label}>Agencia</label>
          <Input placeholder="Nombre de la agencia" {...register('agencyName')} />
        </div>
        <div>
          <label className={label}>Cliente</label>
          <Input placeholder="Nombre del cliente" {...register('customerName')} />
        </div>
      </div>

      {/* Asignación — solo si se pasan drivers/vehicles */}
      {(drivers || vehicles) && (
        <div className="rounded-sm border border-line bg-bg-sunken p-3">
          <p className="mb-3 text-xs font-medium uppercase tracking-widest text-text-dim">
            Asignación
          </p>
          <div className="grid grid-cols-2 gap-3">
            {drivers && (
              <div>
                <label className={label}>Conductor</label>
                <select {...register('driverId')} className={selectCls}>
                  <option value="">Sin asignar</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.firstName} {d.lastName}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {vehicles && (
              <div>
                <label className={label}>Vehículo</label>
                <select {...register('vehicleId')} className={selectCls}>
                  <option value="">Sin asignar</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.plate} — {v.name} ({VEHICLE_TYPE_LABELS[v.type]}, {v.capacity} pax)
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Notas */}
      <div>
        <label className={label}>Notas internas</label>
        <textarea
          {...register('notes')}
          rows={3}
          placeholder="Instrucciones especiales, observaciones…"
          className="w-full resize-none rounded-sm border border-line bg-bg-elev px-2.5 py-2
            text-base text-text placeholder:text-text-dim
            focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      <div className="flex justify-end pt-2">
        <Button type="submit" variant="primary" disabled={loading}>
          {loading ? 'Guardando…' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
