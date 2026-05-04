'use client'

import { useRouter } from 'next/navigation'
import { PageHeader } from '@/shared/components/layout/PageHeader'
import { Button } from '@/shared/components/ui/Button'
import { ServiceForm } from '@/features/services/components/ServiceForm'
import { useCreateService } from '@/features/services/hooks/useCreateService'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/Card'
import { ArrowLeft } from 'lucide-react'

export default function NewServicePage() {
  const router = useRouter()
  const { mutateAsync, isPending } = useCreateService()

  async function handleSubmit(values: Parameters<typeof mutateAsync>[0]) {
    const service = await mutateAsync(values)
    router.push(`/services/${service.id}`)
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <PageHeader
        title="Nuevo servicio"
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
              <CardTitle>Datos del servicio</CardTitle>
            </CardHeader>
            <CardContent>
              <ServiceForm onSubmit={handleSubmit} loading={isPending} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
