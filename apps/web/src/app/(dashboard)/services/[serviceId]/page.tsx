'use client'

import { use, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useService } from '@/features/services/hooks/useService'
import { useCancelService } from '@/features/services/hooks/useCancelService'
import { useUpdateServiceStatus } from '@/features/services/hooks/useUpdateServiceStatus'
import { useDriver } from '@/features/drivers/hooks/useDrivers'
import { useVehicle } from '@/features/vehicles/hooks/useVehicles'
import { ServiceStatusBadge } from '@/features/services/components/ServiceStatusBadge'
import { ServiceTimeline } from '@/features/services/components/ServiceTimeline'
import { QuickAssignModal } from '@/features/assignments/components/QuickAssignModal'
import { IncidentFormModal } from '@/features/incidents/components/IncidentFormModal'
import { PageHeader } from '@/shared/components/layout/PageHeader'
import { Button } from '@/shared/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/Card'
import { ConfirmDialog } from '@/shared/components/feedback/ConfirmDialog'
import { formatDateTime, formatDuration } from '@/shared/utils/format'
import { isServiceEditable } from '@/domain/services/service-rules'
import { getAvailableTransitions, SERVICE_STATUS_CONFIG } from '@/domain/services/service-status'
import { ArrowLeft, Pencil, UserPlus, AlertTriangle, X } from 'lucide-react'
import type { ServiceStatus } from '@/domain/services/service.types'

interface ServiceDetailPageProps {
  params: Promise<{ serviceId: string }>
}

export default function ServiceDetailPage({ params }: ServiceDetailPageProps) {
  const { serviceId }        = use(params)
  const router               = useRouter()
  const { data: service, isPending } = useService(serviceId)
  const cancelMutation       = useCancelService(serviceId)
  const statusMutation       = useUpdateServiceStatus(serviceId)
  const [cancelOpen, setCancelOpen]   = useState(false)
  const [assignOpen, setAssignOpen]   = useState(false)
  const [incidentOpen, setIncidentOpen] = useState(false)

  const driverId  = service?.assignment?.driverId
  const vehicleId = service?.assignment?.vehicleId
  const { data: driver }  = useDriver(driverId  ?? '')
  const { data: vehicle } = useVehicle(vehicleId ?? '')

  if (isPending) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-base text-text-muted">Cargando servicio…</p>
      </div>
    )
  }

  if (!service) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-base text-text-muted">Servicio no encontrado.</p>
      </div>
    )
  }

  const editable    = isServiceEditable(service)
  const transitions = getAvailableTransitions(service.status, 'operator')

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <PageHeader
        title={service.code}
        {...(service.agencyName ? { description: service.agencyName } : {})}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => router.back()}>
              <ArrowLeft size={13} />
              Volver
            </Button>
            {editable && (
              <>
                <Button variant="default" size="sm" onClick={() => setAssignOpen(true)}>
                  <UserPlus size={13} />
                  Asignar
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => router.push(`/services/${serviceId}/edit`)}
                >
                  <Pencil size={13} />
                  Editar
                </Button>
              </>
            )}
            <Button variant="default" size="sm" onClick={() => setIncidentOpen(true)}>
              <AlertTriangle size={13} />
              Incidencia
            </Button>
            {!['completed', 'cancelled', 'no_show'].includes(service.status) && (
              <Button variant="danger" size="sm" onClick={() => setCancelOpen(true)}>
                <X size={13} />
                Cancelar
              </Button>
            )}
          </div>
        }
      />

      <div className="flex-1 overflow-auto p-5">
        <div className="mx-auto grid max-w-5xl gap-4 lg:grid-cols-3">
          {/* Columna principal */}
          <div className="flex flex-col gap-4 lg:col-span-2">
            {/* Datos principales */}
            <Card>
              <CardHeader>
                <CardTitle>Datos del servicio</CardTitle>
                <ServiceStatusBadge status={service.status} />
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-base">
                  <Detail label="Recogida"    value={formatDateTime(service.pickupDateTime)} mono />
                  <Detail label="Fin estimado" value={service.estimatedEndDateTime
                    ? `${formatDateTime(service.estimatedEndDateTime)} (${formatDuration(service.pickupDateTime, service.estimatedEndDateTime)})`
                    : '—'
                  } mono />
                  <Detail label="Origen"      value={service.origin} />
                  <Detail label="Destino"     value={service.destination} />
                  <Detail label="Pasajeros"   value={String(service.passengerCount)} mono />
                  <Detail label="Vuelo"       value={service.flightNumber ?? '—'} mono />
                  <Detail label="Agencia"     value={service.agencyName ?? '—'} />
                  <Detail label="Cliente"     value={service.customerName ?? '—'} />
                  {service.notes && (
                    <div className="col-span-2">
                      <dt className="text-xs text-text-dim uppercase tracking-wider mb-0.5">Notas</dt>
                      <dd className="text-text">{service.notes}</dd>
                    </div>
                  )}
                </dl>
              </CardContent>
            </Card>

            {/* Cambio de estado */}
            {transitions.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Cambiar estado</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {transitions.map((status: ServiceStatus) => (
                      <Button
                        key={status}
                        variant="default"
                        size="sm"
                        onClick={() => statusMutation.mutate(status)}
                        disabled={statusMutation.isPending}
                      >
                        → {SERVICE_STATUS_CONFIG[status].label}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Timeline de eventos */}
            <Card>
              <CardHeader>
                <CardTitle>Timeline de eventos</CardTitle>
              </CardHeader>
              <CardContent>
                <ServiceTimeline events={service.events ?? []} />
              </CardContent>
            </Card>
          </div>

          {/* Columna lateral */}
          <div className="flex flex-col gap-4">
            {/* Asignación */}
            <Card>
              <CardHeader>
                <CardTitle>Asignación</CardTitle>
              </CardHeader>
              <CardContent>
                {service.assignment ? (
                  <dl className="flex flex-col gap-2 text-base">
                    <Detail
                      label="Conductor"
                      value={driver ? `${driver.firstName} ${driver.lastName}` : service.assignment.driverId}
                    />
                    <Detail
                      label="Vehículo"
                      value={vehicle ? `${vehicle.plate} · ${vehicle.name}` : service.assignment.vehicleId}
                    />
                    <Detail
                      label="Asignado"
                      value={formatDateTime(service.assignment.assignedAt)}
                      mono
                    />
                  </dl>
                ) : (
                  <div className="flex flex-col gap-2">
                    <p className="text-base text-text-dim">Sin asignar</p>
                    {editable && (
                      <Button variant="default" size="sm" onClick={() => setAssignOpen(true)}>
                        <UserPlus size={13} />
                        Asignar conductor y vehículo
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Incidencias */}
            {(service.incidents?.length ?? 0) > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Incidencias</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="flex flex-col gap-2">
                    {service.incidents?.map((inc) => (
                      <li key={inc.id} className="text-base">
                        <span className="font-medium text-crit-text">{inc.type}</span>
                        {' · '}
                        <span className="text-text-muted">{inc.description.slice(0, 60)}…</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancelar servicio"
        description={`¿Confirmas que quieres cancelar el servicio ${service.code}? Esta acción no se puede deshacer.`}
        confirmLabel="Sí, cancelar"
        variant="danger"
        onConfirm={() => {
          cancelMutation.mutate(undefined, { onSuccess: () => setCancelOpen(false) })
        }}
        loading={cancelMutation.isPending}
      />

      <QuickAssignModal
        open={assignOpen}
        onOpenChange={setAssignOpen}
        service={service}
      />

      <IncidentFormModal
        open={incidentOpen}
        onOpenChange={setIncidentOpen}
        serviceId={service.id}
        {...(driverId  ? { driverId }  : {})}
        {...(vehicleId ? { vehicleId } : {})}
      />
    </div>
  )
}

function Detail({
  label,
  value,
  mono,
}: {
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider text-text-dim mb-0.5">{label}</dt>
      <dd className={mono ? 'font-mono text-xs tabular-nums text-text' : 'text-text'}>
        {value}
      </dd>
    </div>
  )
}
