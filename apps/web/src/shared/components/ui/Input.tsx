import * as React from 'react'
import { cn } from '@/shared/utils/cn'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, error, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-[30px] w-full rounded-sm border border-line bg-bg-elev px-2.5 text-base text-text',
          'placeholder:text-text-dim',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:border-accent',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          error && 'border-crit focus-visible:ring-crit',
          className,
        )}
        ref={ref}
        {...props}
      />
    )
  },
)
Input.displayName = 'Input'

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: boolean }
>(({ className, error, ...props }, ref) => (
  <textarea
    className={cn(
      'flex min-h-[80px] w-full rounded-sm border border-line bg-bg-elev px-2.5 py-2 text-base text-text',
      'placeholder:text-text-dim resize-none',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:border-accent',
      'disabled:opacity-50 disabled:cursor-not-allowed',
      error && 'border-crit focus-visible:ring-crit',
      className,
    )}
    ref={ref}
    {...props}
  />
))
Textarea.displayName = 'Textarea'

export { Input, Textarea }
