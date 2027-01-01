import Link from 'next/link'
import { cn } from '@/lib/utils'
import type { RangeDays } from '@/lib/metrics'

export function RangeSwitcher({
  range,
  labels,
  ariaLabel,
}: {
  range: RangeDays
  labels: Record<RangeDays, string>
  ariaLabel: string
}) {
  return (
    <nav
      aria-label={ariaLabel}
      className="inline-flex items-center gap-1 rounded-xl border border-border bg-card p-1 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
    >
      {([30, 90] as RangeDays[]).map((option) => {
        const active = option === range
        return (
          <Link
            key={option}
            href={`/?range=${option}`}
            aria-current={active ? 'true' : undefined}
            className={cn(
              'inline-flex h-8 items-center rounded-lg px-3 text-xs font-medium transition-colors',
              active ? 'bg-ink text-white' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            {labels[option]}
          </Link>
        )
      })}
    </nav>
  )
}
