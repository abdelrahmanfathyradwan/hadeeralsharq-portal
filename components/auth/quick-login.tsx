'use client'

import { AlertCircle, UserRound } from 'lucide-react'
import { useActionState, useState } from 'react'
import { useI18n } from '@/components/i18n-provider'
import { Button } from '@/components/ui/button'
import { quickLoginAction } from '@/lib/actions/auth'
import { cn } from '@/lib/utils'
import type { Plan } from '@/lib/types'

export function QuickLogin() {
  const { t } = useI18n()
  const [plan, setPlan] = useState<Plan>('pro')
  const [state, formAction, pending] = useActionState(quickLoginAction, null)

  return (
    <section aria-label={t('auth.demo.title')} className="mt-7 rounded-xl border border-dashed border-border bg-muted/50 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-foreground">{t('auth.demo.title')}</h3>
        <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-medium text-brand-strong">
          {t('common.demo')}
        </span>
      </div>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{t('auth.demo.desc')}</p>

      <form action={formAction} className="mt-4 flex flex-col gap-3">
        <fieldset>
          <legend className="mb-1.5 text-xs font-medium text-muted-foreground">{t('auth.demo.plan')}</legend>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-card p-1 ring-1 ring-border">
            {(['basic', 'pro'] as const).map((option) => {
              const active = plan === option
              return (
                <label
                  key={option}
                  className={cn(
                    'flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                    active ? 'bg-ink text-white' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <input
                    type="radio"
                    name="plan"
                    value={option}
                    checked={active}
                    onChange={() => setPlan(option)}
                    className="sr-only"
                  />
                  {t(option === 'basic' ? 'plan.basicShort' : 'plan.proShort')}
                </label>
              )
            })}
          </div>
        </fieldset>

        {state?.error ? (
          <p role="alert" className="flex items-start gap-2 rounded-lg border border-brand/20 bg-brand-soft px-3 py-2 text-xs leading-relaxed text-brand-strong">
            <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>{t(state.error)}</span>
          </p>
        ) : null}

        <div className="grid gap-2">
          <Button
            type="submit"
            name="role"
            value="client"
            variant="outline"
            disabled={pending}
            className="h-auto flex-col items-start gap-1 rounded-xl border-border bg-card px-4 py-3 text-start whitespace-normal hover:border-brand/30 hover:bg-brand-soft/60"
          >
            <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
              <UserRound className="size-4 text-brand" aria-hidden="true" />
              {t('auth.demo.client')}
            </span>
            <span className="text-xs font-normal leading-relaxed text-muted-foreground">{t('auth.demo.clientHint')}</span>
          </Button>
        </div>
      </form>
    </section>
  )
}
