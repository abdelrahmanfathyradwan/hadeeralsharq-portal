import Link from 'next/link'
import { ArrowUpRight, Lock, Sparkles } from 'lucide-react'
import { UpgradeButton } from '@/components/portal/upgrade-button'
import type { Translator } from '@/lib/i18n'

function PreviewSkeleton() {
  return (
    <div aria-hidden="true" className="pointer-events-none select-none p-5 opacity-70 blur-[5px] sm:p-6">
      <div className="h-4 w-40 rounded bg-muted" />
      <div className="mt-3 h-3 w-72 max-w-full rounded bg-muted" />
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="rounded-xl border border-border bg-muted/50 p-4">
            <div className="h-3 w-20 rounded bg-border" />
            <div className="mt-3 h-7 w-16 rounded bg-border" />
            <div className="mt-4 h-2 w-full rounded bg-border" />
            <div className="mt-2 h-2 w-2/3 rounded bg-border" />
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-col gap-3 rounded-xl border border-border bg-muted/40 p-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="flex items-center gap-4">
            <div className="h-3 flex-1 rounded bg-border" />
            <div className="h-3 w-16 rounded bg-border" />
            <div className="h-3 w-12 rounded bg-border" />
            <div className="h-6 w-20 rounded-full bg-border" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function ProLock({ t }: { t: Translator }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-card">
      <PreviewSkeleton />
      <div className="absolute inset-0 flex items-center justify-center bg-linear-to-b from-card/30 via-card/80 to-card p-4">
        <div className="w-full max-w-md rounded-2xl border border-brand/20 bg-card p-6 text-center shadow-[0_24px_48px_-24px_rgba(15,23,42,0.35)] sm:p-7">
          <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <Lock className="size-5" aria-hidden="true" />
          </span>
          <p className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold tracking-wider text-brand-strong">
            <Sparkles className="size-3.5" aria-hidden="true" />
            {t('nav.pro')}
          </p>
          <h2 className="mt-2 text-lg font-bold text-foreground sm:text-xl">{t('pro.lock.title')}</h2>
          <p className="mt-2 text-pretty text-sm leading-relaxed text-muted-foreground">{t('pro.lock.desc')}</p>
          <p className="mt-3 text-xs font-medium text-warning">{t('pro.lock.price')}</p>
          <div className="mt-5">
            <UpgradeButton />
          </div>
        </div>
      </div>
    </div>
  )
}

export function ProBanner({ t }: { t: Translator }) {
  return (
    <aside className="flex flex-col gap-4 rounded-2xl bg-ink p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-7">
      <div className="flex items-start gap-3.5">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
          <Sparkles className="size-5 text-white" aria-hidden="true" />
        </span>
        <div>
          <p className="text-base font-semibold">{t('pro.upsell.title')}</p>
          <p className="mt-1 max-w-2xl text-pretty text-sm leading-relaxed text-sidebar-muted">{t('pro.upsell.desc')}</p>
        </div>
      </div>
      <Link
        href="/ai-radar"
        className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white px-4 text-sm font-semibold text-ink transition-colors hover:bg-white/90"
      >
        {t('pro.upsell.cta')}
        <ArrowUpRight className="size-4" aria-hidden="true" />
      </Link>
    </aside>
  )
}
