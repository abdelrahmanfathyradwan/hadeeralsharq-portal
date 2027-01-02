import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { LoginForm } from '@/components/auth/login-form'
import { LoginHero } from '@/components/auth/login-hero'
import { QuickLogin } from '@/components/auth/quick-login'
import { ArdonMark } from '@/components/portal/ardon-mark'
import { LanguageSwitcher } from '@/components/portal/language-switcher'
import { demoLoginEnabled, hasSupabaseEnv, isDemoMode } from '@/lib/env'
import { getI18n } from '@/lib/i18n-server'
import { getSession } from '@/lib/session'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t('meta.login') }
}

function safeNext(value: string | undefined) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return '/'
  return value
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const session = await getSession()
  if (session) redirect('/')

  const params = await searchParams
  const { t, lang } = await getI18n()
  const showDemo = demoLoginEnabled()
  const showLoginForm = hasSupabaseEnv() || !isDemoMode()

  return (
    <div className="grid min-h-dvh bg-background lg:grid-cols-[1.06fr_1fr]">
      <LoginHero t={t} />

      <main className="relative flex flex-col px-5 py-6 sm:px-10 sm:py-8">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 lg:hidden">
            <ArdonMark tone="dark" className="size-8" />
            <span className="font-display text-base font-semibold tracking-[0.18em] text-foreground">HADEER</span>
          </span>
          <span className="hidden lg:block" />
          <LanguageSwitcher />
        </div>

        <div className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-md">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_24px_48px_-28px_rgba(15,23,42,0.28)] sm:p-8">
              <img
                src="/hadeer-logo.jpg"
                alt={lang === 'ar' ? 'هدير الشرق — Hadeer Alsharq' : 'Hadeer Alsharq — هدير الشرق'}
                width={691}
                height={400}
                className="h-14 w-auto rounded-lg sm:h-16"
              />
              <h2 className="mt-6 text-2xl font-bold text-foreground">{t('auth.title')}</h2>
              <p className="mt-1.5 text-pretty text-sm leading-relaxed text-muted-foreground">{t('auth.subtitle')}</p>

              {showLoginForm ? (
                <div className="mt-6">
                  <LoginForm nextPath={safeNext(params.next)} />
                </div>
              ) : null}

              {showDemo ? <QuickLogin /> : null}
            </div>

            <p className="mt-5 px-2 text-center text-xs leading-relaxed text-muted-foreground">{t('auth.footnote')}</p>
          </div>
        </div>
      </main>
    </div>
  )
}
