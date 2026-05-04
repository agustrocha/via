import { Badge } from '@/shared/components/ui/Badge'
import { SERVICE_STATUS_CONFIG } from '@/domain/services/service-status'
import type { ServiceStatus } from '@/domain/services/service.types'

interface ServiceStatusBadgeProps {
  status: ServiceStatus
  dot?: boolean
}

export function ServiceStatusBadge({ status, dot = true }: ServiceStatusBadgeProps) {
  const config = SERVICE_STATUS_CONFIG[status]
  return (
    <Badge tone={config.tone} dot={dot}>
      {config.label}
    </Badge>
  )
}
