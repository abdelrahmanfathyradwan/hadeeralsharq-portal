'use client'

import { AlertCircle } from 'lucide-react'
import { useActionState } from 'react'
import { useI18n } from '@/components/i18n-provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { signInAction } from '@/lib/actions/auth'

export function LoginForm({ nextPath }: { nextPath: string }) {
  const { t } = useI18n()
  const [state, formAction, pending] = useActionState(signInAction, null)

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="next" value={nextPath} />

      {state?.error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-brand/20 bg-brand-soft px-3 py-2.5 text-sm leading-relaxed text-brand-strong"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{t(state.error)}</span>
        </div>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="login-email">{t('auth.email')}</Label>
        <Input
          id="login-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          dir="ltr"
          placeholder="name@hadeer-alsharq.com"
          className="h-11 px-3 text-sm"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="login-password">{t('auth.password')}</Label>
        <Input
          id="login-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          dir="ltr"
          className="h-11 px-3 text-sm"
        />
      </div>

      <Button
        type="submit"
        disabled={pending}
        className="mt-1 h-11 w-full rounded-xl bg-brand text-[15px] font-semibold text-white hover:bg-brand-strong"
      >
        {pending ? t('auth.submitting') : t('auth.submit')}
      </Button>
    </form>
  )
}
