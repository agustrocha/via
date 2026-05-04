'use client'

import { use } from 'react'
import { useRouter } from 'next/navigation'
import { useService } from '@/features/services/hooks/useService'
import { useUpdateService } from '@/features/services/hooks/useUpdateService'
import { useDrivers } from '@/features/drivers/hooks/useDrivers'
import { useVehicles } from '@/features/vehicles/hooks/useVehicles'
import { useCurrentUser } from '@/shared/hooks/useCurrentUser'
import { createAssignment } from '@/infrastructure/repositories/assignments.repository'
import { ServiceForm, serviceToFormValues } from '@/features/services/components/ServiceForm'
import { PageHeader } from '@/shared/components/layout/PageHeader'
import { Button } from '@/shared/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/Card'
import { ArrowLeft } from 'lucide-react'
import type { ServiceFormValues } from '@/features/services/schemas/service.schema'
import type { Driver } from '@/domain/drivers/driver.types'
import type { Vehicle } from '@/domain/vehicles/vehicle.types'

interface EditServicePageProps {
  params: Promise<{ serviceId: string }>
}

export default function EditServicePage({ params }: EditServicePageProps) {
  const { serviceId }        = use(params)
  const router               = useRouter()
  const { user }             = useCurrentUser()
  const { data: service, isPending } = useService(serviceId)
  const updateMutation       = useUpdateService(serviceId)
  const { data: drivers  = [] } = useDrivers()
  const { data: vehicles = [] } = useVehicles()

  if (isPending) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-base text-text-muted">Cargando…</p>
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

  async function handleSubmit(values: ServiceFormValues) {
    await updateMutation.mutateAsync(values)

    // Guardar asignación si se seleccionaron conductor y vehículo
    if (values.driverId && values.vehicleId) {
      await createAssignment(
        { serviceId, driverId: values.driverId, vehicleId: values.vehicleId },
        user?.id ?? 'system',
      )
    }

    router.push(`/services/${serviceId}`)
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <PageHeader
        title={`Editar ${service.code}`}
        actions={
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft size={13} />
            Volver
          </Button>
        }
      />
      <div className="flex-1 overflow-auto p-5">
        <div className="mx-auto max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle>Editar servicio</CardTitle>
            </CardHeader>
            <CardContent>
              <ServiceForm
                defaultValues={serviceToFormValues(service)}
                onSubmit={handleSubmit}
                loading={updateMutation.isPending}
                submitLabel="Guardar cambios"
                drivers={drivers as Driver[]}
                vehicles={vehicles as Vehicle[]}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
