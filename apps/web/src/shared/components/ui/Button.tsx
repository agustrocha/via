import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/shared/utils/cn'

const buttonVariants = cva(
  'inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm font-ui font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
  {
    variants: {
      variant: {
        default:  'border border-line bg-bg-elev text-text hover:bg-bg-hover',
        primary:  'border border-text bg-text text-bg hover:opacity-90',
        ghost:    'border border-transparent bg-transparent text-text-muted hover:bg-bg-hover hover:text-text',
        danger:   'border border-crit-soft bg-crit-soft text-crit-text hover:opacity-90',
        link:     'border-none bg-transparent p-0 text-accent-text underline-offset-4 hover:underline',
      },
      size: {
        sm:      'h-[26px] px-2 text-xs',
        default: 'h-[30px] px-3 text-base',
        lg:      'h-[36px] px-4 text-md',
        icon:    'h-[28px] w-[28px] p-0 justify-center',
      },
    },
    defaultVariants: {
      variant: 'default',
      size:    'default',
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  },
)
Button.displayName = 'Button'

export { Button, buttonVariants }
