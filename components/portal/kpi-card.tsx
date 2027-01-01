import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { TrendBadge } from '@/components/portal/trend'
import { cn } from '@/lib/utils'

export function KpiCard({
  icon: Icon,
  label,
  value,
  hint,
  delta,
  deltaKind = 'percent',
  footer,
  highlighted = false,
  tone = 'neutral',
}: {
  icon: LucideIcon
  label: string
  value: string
  hint: string
  delta: number | null
  deltaKind?: 'percent' | 'position'
  footer?: ReactNode
  highlighted?: boolean
  tone?: 'neutral' | 'brand' | 'navy'
}) {
  return (
    <article
      className={cn(
        'group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_-12px_rgba(15,23,42,0.14)] shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_28px_-24px_rgba(15,23,42,0.22)]',
        highlighted
          ? 'border-brand/30 bg-[linear-gradient(180deg,var(--brand-soft)_0%,var(--card)_45%)]'
          : 'border-border',
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-x-0 top-0 h-1',
          tone === 'brand' ? 'bg-brand' : tone === 'navy' ? 'bg-navy' : 'bg-border/90',
        )}
      />

      <div>
        <div className="flex items-center justify-between gap-3 pt-1">
          <h3 className="text-sm font-semibold text-foreground/80">{label}</h3>
          <span
            className={cn(
              'inline-flex size-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105',
              tone === 'brand'
                ? 'bg-brand text-white shadow-sm shadow-brand/25'
                : tone === 'navy'
                  ? 'bg-navy-soft text-navy'
                  : 'bg-muted text-foreground',
            )}
          >
            <Icon className="size-[18px]" aria-hidden="true" />
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-1.5">
          <p
            className={cn(
              'font-display text-[32px] font-bold leading-none tracking-tight tabular-nums',
              highlighted ? 'text-brand-strong' : 'text-foreground',
            )}
          >
            {value}
          </p>
          <TrendBadge value={delta} kind={deltaKind} />
        </div>

        <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">{hint}</p>
      </div>

      {footer ? (
        <div className="mt-4 border-t border-border/60 pt-3.5">{footer}</div>
      ) : null}
    </article>
  )
}
