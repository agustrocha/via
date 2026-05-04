import type { ServiceType } from '@/domain/services/service.types'

const TYPE_SHORT: Record<ServiceType, string> = {
  airport_transfer: 'TR',
  private_transfer: 'TP',
  shuttle:          'SH',
  excursion:        'EX',
  school_transport: 'SC',
  other:            'OT',
}

interface ServiceTypeBadgeProps {
  type: ServiceType
}

export function ServiceTypeBadge({ type }: ServiceTypeBadgeProps) {
  return (
    <span className="inline-flex items-center rounded-xs border border-line bg-bg-elev px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-wider text-text-dim">
      {TYPE_SHORT[type] ?? '??'}
    </span>
  )
}
