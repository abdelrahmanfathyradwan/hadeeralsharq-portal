'use client'

import { Check, Sparkles } from 'lucide-react'
import { useActionState } from 'react'
import { useI18n } from '@/components/i18n-provider'
import { Button } from '@/components/ui/button'
import { requestUpgradeAction } from '@/lib/actions/portal'
import type { ActionState } from '@/lib/types'

export function UpgradeButton() {
  const { t } = useI18n()
  const [state, formAction, pending] = useActionState<ActionState, FormData>(async () => requestUpgradeAction(), null)

  if (state?.ok) {
    return (
      <div role="status" className="flex flex-col items-center gap-1 rounded-xl bg-success-soft px-4 py-3 text-center">
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-success">
          <Check className="size-4" aria-hidden="true" />
          {t('pro.lock.doneTitle')}
        </span>
        <p className="text-xs leading-relaxed text-success">{t('pro.lock.doneDesc')}</p>
      </div>
    )
  }

  return (
    <form action={formAction} className="flex flex-col gap-2">
      {state?.error ? (
        <p role="alert" className="text-xs font-medium text-brand-strong">
          {t(state.error)}
        </p>
      ) : null}
      <Button
        type="submit"
        disabled={pending}
        className="h-11 w-full rounded-xl bg-brand text-sm font-semibold text-white hover:bg-brand-strong"
      >
        <Sparkles className="size-4" aria-hidden="true" />
        {pending ? t('pro.lock.pending') : t('pro.lock.cta')}
      </Button>
    </form>
  )
}
