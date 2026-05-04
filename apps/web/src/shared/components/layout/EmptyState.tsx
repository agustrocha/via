import { cn } from '@/shared/utils/cn'

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 py-16 text-center',
        className,
      )}
    >
      {icon && (
        <div className="text-text-dim opacity-40">{icon}</div>
      )}
      <div className="flex flex-col gap-1">
        <p className="text-md font-medium text-text">{title}</p>
        {description && (
          <p className="max-w-xs text-base text-text-muted">{description}</p>
        )}
      </div>
      {action && <div className="mt-1">{action}</div>}
    </div>
  )
}
