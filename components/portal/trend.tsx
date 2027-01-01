import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDelta } from '@/lib/format'

export function TrendBadge({
  value,
  kind = 'percent',
  className,
}: {
  value: number | null
  kind?: 'percent' | 'position'
  className?: string
}) {
  if (value === null || !Number.isFinite(value)) return null

  const rounded = kind === 'position' ? Math.round(value * 10) / 10 : Math.round(value)
  const flat = Math.abs(rounded) < 0.05

  if (flat) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-0.5 rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold tabular-nums text-muted-foreground',
          className,
        )}
      >
        <Minus className="size-3" aria-hidden="true" />0
      </span>
    )
  }

  const improving = kind === 'position' ? rounded < 0 : rounded > 0
  const Icon = rounded > 0 ? ArrowUpRight : ArrowDownRight
  const text = kind === 'position' ? `${rounded > 0 ? '+' : '−'}${Math.abs(rounded).toFixed(1)}` : formatDelta(value)

  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums',
        improving ? 'bg-success-soft text-success' : 'bg-brand-soft text-brand-strong',
        className,
      )}
    >
      <Icon className="size-3" aria-hidden="true" />
      {text}
    </span>
  )
}
