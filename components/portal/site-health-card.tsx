import { Activity, ShieldCheck } from 'lucide-react'
import { Pill } from '@/components/portal/pill'
import { SectionCard } from '@/components/portal/section'
import { formatNumber } from '@/lib/format'
import type { Translator } from '@/lib/i18n'
import type { Workspace } from '@/lib/types'

function SpeedTile({ label, score, t }: { label: string; score: number; t: Translator }) {
  const excellent = score >= 90
  return (
    <div className="rounded-xl border border-border/70 bg-muted/40 p-3.5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1.5 flex items-baseline gap-1">
        <span className="font-display text-[26px] font-semibold leading-none tabular-nums text-foreground">
          {score}
        </span>
        <span className="text-[11px] text-muted-foreground">{t('health.outOf')}</span>
      </p>
      <Pill tone={excellent ? 'success' : 'warning'} className="mt-2.5">
        {excellent ? t('health.excellent') : `${score}/100`}
      </Pill>
    </div>
  )
}

export function SiteHealthCard({ workspace, t }: { workspace: Workspace; t: Translator }) {
  const total = Math.max(workspace.total_pages, 1)
  const percent = Math.min(100, Math.round((workspace.indexed_pages / total) * 100))

  return (
    <SectionCard
      title={t('health.title')}
      icon={<Activity className="size-4" aria-hidden="true" />}
      className="h-full"
      bodyClassName="flex flex-col gap-5 p-5 sm:p-6"
    >
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p
            dir="ltr"
            className="font-display text-[28px] font-semibold leading-none tabular-nums text-foreground"
          >
            {formatNumber(workspace.indexed_pages)}
            <span className="text-lg font-medium text-muted-foreground"> / {formatNumber(workspace.total_pages)}</span>
          </p>
          <Pill tone="brand">{percent}%</Pill>
        </div>
        <p className="mt-2 text-[13px] font-medium text-foreground/85">{t('health.indexed')}</p>
        <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-muted" role="presentation">
          <div className="h-full rounded-full bg-brand" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{t('health.indexedNote')}</p>
      </div>

      <div>
        <p className="mb-2 text-xs font-medium text-muted-foreground">{t('health.pagespeed')}</p>
        <div className="grid grid-cols-2 gap-3">
          <SpeedTile label={t('health.ar')} score={workspace.pagespeed_ar} t={t} />
          <SpeedTile label={t('health.en')} score={workspace.pagespeed_en} t={t} />
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-xl bg-success-soft px-3.5 py-3">
        <ShieldCheck className="size-5 shrink-0 text-success" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-[11px] text-success/80">{t('health.technical')}</p>
          <p className="text-[13px] font-semibold leading-snug text-success">{t('health.stable')}</p>
        </div>
      </div>
    </SectionCard>
  )
}
