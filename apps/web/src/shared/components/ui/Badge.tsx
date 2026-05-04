import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/shared/utils/cn'
import type { Tone } from '@/shared/types/common.types'

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-xs font-medium whitespace-nowrap',
  {
    variants: {
      tone: {
        neutral: 'bg-tag-soft text-tag',
        ok:      'bg-ok-soft text-ok-text',
        warn:    'bg-warn-soft text-warn-text',
        crit:    'bg-crit-soft text-crit-text',
        info:    'bg-accent-soft text-accent-text',
        violet:  'bg-violet-soft text-violet-text',
      },
      square: {
        true:  'rounded-sm',
        false: 'rounded-full',
      },
    },
    defaultVariants: {
      tone:   'neutral',
      square: false,
    },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean
  tone?: Tone
}

function Badge({ className, tone, square, dot = false, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ tone, square, className }))} {...props}>
      {dot && (
        <span
          className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-current"
          aria-hidden
        />
      )}
      {children}
    </span>
  )
}

export { Badge, badgeVariants }
