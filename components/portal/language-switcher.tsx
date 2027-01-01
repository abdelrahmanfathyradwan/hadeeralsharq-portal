'use client'

import { Languages } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { setLanguageAction } from '@/lib/actions/auth'
import { useI18n } from '@/components/i18n-provider'
import { cn } from '@/lib/utils'

export function LanguageSwitcher({ variant = 'default' }: { variant?: 'default' | 'sidebar' }) {
  const { lang, t } = useI18n()
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const nextLang = lang === 'ar' ? 'en' : 'ar'

  function handleSwitch() {
    startTransition(async () => {
      await setLanguageAction(nextLang)
      router.refresh()
    })
  }

  return (
    <button
      type="button"
      onClick={handleSwitch}
      disabled={pending}
      aria-label={t('shell.switchLang')}
      className={cn(
        'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors disabled:opacity-60',
        variant === 'sidebar'
          ? 'border-sidebar-border text-sidebar-foreground hover:bg-white/10'
          : 'border-border bg-card text-foreground hover:bg-muted',
      )}
    >
      <Languages className="size-3.5" aria-hidden="true" />
      {t('shell.switchTo')}
    </button>
  )
}
