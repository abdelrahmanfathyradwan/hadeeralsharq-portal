import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type PillTone = 'neutral' | 'brand' | 'success' | 'warning' | 'navy' | 'ink' | 'outline'

const TONES: Record<PillTone, string> = {
  neutral: 'border-transparent bg-muted text-muted-foreground',
  brand: 'border-brand/15 bg-brand-soft text-brand-strong',
  success: 'border-success/15 bg-success-soft text-success',
  warning: 'border-warning/20 bg-warning-soft text-warning',
  navy: 'border-navy/15 bg-navy-soft text-navy',
  ink: 'border-transparent bg-ink text-white',
  outline: 'border-border bg-card text-foreground',
}

export function Pill({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: PillTone
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium leading-none',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
