import { cn } from '@/shared/utils/cn'

interface PageHeaderProps {
  title: string
  description?: string
  actions?: React.ReactNode
  className?: string
}

export function PageHeader({ title, description, actions, className }: PageHeaderProps) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-between border-b border-line bg-bg-elev px-5 py-3',
        className,
      )}
    >
      <div className="flex flex-col gap-0.5">
        <h1 className="text-md font-semibold leading-none tracking-tight text-text">{title}</h1>
        {description && (
          <p className="text-base text-text-muted">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex items-center gap-2">{actions}</div>
      )}
    </div>
  )
}
