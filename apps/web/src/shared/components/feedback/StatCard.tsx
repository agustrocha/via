import { cn } from '@/shared/utils/cn'
import type { Tone } from '@/shared/types/common.types'

interface StatCardProps {
  label: string
  value: number | string
  total?: number | string
  delta?: string
  tone?: Tone
  className?: string
  onClick?: () => void
}

export function StatCard({ label, value, total, delta, tone, className, onClick }: StatCardProps) {
  const toneClasses: Record<string, string> = {
    ok:   'text-ok-text',
    warn: 'text-warn-text',
    crit: 'text-crit-text',
    info: 'text-accent-text',
  }

  const accentColors: Record<string, string> = {
    ok:   'bg-ok',
    warn: 'bg-warn',
    crit: 'bg-crit',
    info: 'bg-accent',
  }

  return (
    <div
      onClick={onClick}
      className={cn(
        'relative flex cursor-pointer flex-col gap-1.5 rounded-md border border-line bg-bg-elev p-3.5',
        'transition-colors hover:border-line-strong',
        className,
      )}
    >
      {/* Barra de acento izquierda */}
      {tone && tone !== 'neutral' && tone !== 'violet' && (
        <span
          className={cn(
            'absolute inset-y-3 left-0 w-0.5 rounded-full',
            accentColors[tone],
          )}
          aria-hidden
        />
      )}

      <p className="text-2xs font-medium uppercase tracking-widest text-text-muted pl-1">
        {label}
      </p>

      <p
        className={cn(
          'font-mono text-3xl font-semibold tracking-tight',
          tone && toneClasses[tone] ? toneClasses[tone] : 'text-text',
        )}
      >
        {value}
        {total !== undefined && (
          <span className="ml-1.5 text-lg font-normal text-text-dim">/ {total}</span>
        )}
      </p>

      {delta && (
        <p className="text-xs text-text-dim">{delta}</p>
      )}
    </div>
  )
}
