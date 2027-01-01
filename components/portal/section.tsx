import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function PageHeader({
  title,
  subtitle,
  eyebrow,
  children,
}: {
  title: ReactNode
  subtitle?: ReactNode
  eyebrow?: ReactNode
  children?: ReactNode
}) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? (
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground">{eyebrow}</div>
        ) : null}
        <h1 className="break-words [overflow-wrap:anywhere] text-balance text-xl font-bold leading-snug text-foreground sm:text-[28px]">{title}</h1>
        {subtitle ? (
          <p className="mt-1.5 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
            {subtitle}
          </p>
        ) : null}
      </div>
      {children ? <div className="flex shrink-0 flex-wrap items-center gap-2">{children}</div> : null}
    </header>
  )
}

export function SectionCard({
  title,
  description,
  action,
  icon,
  children,
  className,
  bodyClassName,
}: {
  title?: ReactNode
  description?: ReactNode
  action?: ReactNode
  icon?: ReactNode
  children?: ReactNode
  className?: string
  bodyClassName?: string
}) {
  return (
    <section
      className={cn(
        'min-w-0 overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_28px_-24px_rgba(15,23,42,0.25)]',
        className,
      )}
    >
      {title || action ? (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            {icon ? <div className="mt-0.5 text-brand">{icon}</div> : null}
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-foreground sm:text-[17px]">{title}</h2>
              {description ? (
                <p className="mt-0.5 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">{description}</p>
              ) : null}
            </div>
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      ) : null}
      <div className={bodyClassName}>{children}</div>
    </section>
  )
}
