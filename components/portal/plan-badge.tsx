'use client'

import { Sparkles } from 'lucide-react'
import { useI18n } from '@/components/i18n-provider'
import { cn } from '@/lib/utils'
import type { Plan } from '@/lib/types'

export function PlanBadge({ plan, className }: { plan: Plan; className?: string }) {
  const { t } = useI18n()

  if (plan === 'pro') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 rounded-full bg-brand px-2.5 py-1 text-[11px] font-semibold leading-none text-white',
          className,
        )}
      >
        <Sparkles className="size-3" aria-hidden="true" />
        {t('plan.proShort')}
      </span>
    )
  }

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-medium leading-none text-muted-foreground',
        className,
      )}
    >
      {t('plan.basicShort')}
    </span>
  )
}
