import { FileText, LineChart, RefreshCw } from 'lucide-react'
import { ArdonMark } from '@/components/portal/ardon-mark'
import type { Translator } from '@/lib/i18n'

export function LoginHero({ t }: { t: Translator }) {
  const features = [
    { icon: LineChart, title: t('auth.hero.f1t'), description: t('auth.hero.f1d') },
    { icon: FileText, title: t('auth.hero.f2t'), description: t('auth.hero.f2d') },
    { icon: RefreshCw, title: t('auth.hero.f3t'), description: t('auth.hero.f3d') },
  ]

  return (
    <aside className="relative hidden overflow-hidden bg-ink text-sidebar-foreground lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-14">
      <div aria-hidden="true" className="blueprint-grid pointer-events-none absolute inset-0" />
      <ArdonMark
        tone="light"
        className="pointer-events-none absolute -bottom-28 -start-24 h-[460px] w-[460px] opacity-[0.16]"
      />

      <div className="relative flex items-center gap-3">
        <ArdonMark tone="light" className="size-11" />
        <div>
          <p className="font-display text-lg font-semibold tracking-[0.18em] text-white">HADEER ALSHARQ</p>
          <p className="mt-0.5 text-xs text-sidebar-muted">{t('brand.full')}</p>
        </div>
      </div>

      <div className="relative max-w-xl">
        <p className="mb-5 inline-flex items-center gap-2 text-xs font-medium text-sidebar-muted">
          <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
          {t('brand.portal')} · {t('brand.city')}
        </p>
        <h1 className="text-balance text-4xl font-bold leading-[1.3] text-white xl:text-[44px]">
          {t('auth.hero.title')}
        </h1>
        <p className="mt-4 max-w-md text-pretty text-base leading-relaxed text-sidebar-muted">
          {t('auth.hero.subtitle')}
        </p>

        <ul className="mt-10 flex flex-col gap-5">
          {features.map((feature) => (
            <li key={feature.title} className="flex items-start gap-3.5">
              <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-sidebar-border bg-white/[0.06] text-white">
                <feature.icon className="size-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">{feature.title}</p>
                <p className="mt-0.5 max-w-sm text-[13px] leading-relaxed text-sidebar-muted">{feature.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative flex items-center justify-between text-xs text-sidebar-muted">
        <span className="font-display tracking-wide">hadeer-alsharq.com</span>
        <span>{t('brand.city')}</span>
      </div>
    </aside>
  )
}
