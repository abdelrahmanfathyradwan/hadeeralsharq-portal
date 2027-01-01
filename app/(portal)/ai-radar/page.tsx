import type { Metadata } from 'next'
import { CheckCircle2, Clock, Quote, Radar } from 'lucide-react'
import { Pill } from '@/components/portal/pill'
import { ProLock } from '@/components/portal/pro-lock'
import { PageHeader, SectionCard } from '@/components/portal/section'
import { formatDate, formatNumber } from '@/lib/format'
import { getI18n } from '@/lib/i18n-server'
import { getGeoChecks } from '@/lib/repo'
import { requireSession } from '@/lib/session'
import type { GeoPlatform } from '@/lib/types'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t('meta.aiRadar') }
}

const PLATFORMS: GeoPlatform[] = ['chatgpt', 'gemini', 'perplexity', 'ai_overview']

function CitationRing({ cited, total, caption }: { cited: number; total: number; caption: string }) {
  const percent = total > 0 ? Math.round((cited / total) * 100) : 0
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const dash = (percent / 100) * circumference

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg viewBox="0 0 128 128" className="size-40 -rotate-90" aria-hidden="true">
        <circle cx="64" cy="64" r={radius} fill="none" stroke="var(--muted)" strokeWidth="11" />
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="var(--brand)"
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <bdi dir="ltr" className="font-display text-[34px] font-semibold leading-none tabular-nums text-foreground">
          {formatNumber(cited)}
          <span className="text-xl font-medium text-muted-foreground"> / {formatNumber(total)}</span>
        </bdi>
        <span className="mt-1.5 max-w-[110px] text-center text-[11px] leading-snug text-muted-foreground">{caption}</span>
      </div>
    </div>
  )
}

export default async function AiRadarPage() {
  const session = await requireSession()
  const { t, lang } = await getI18n()

  if (session.workspace.plan !== 'pro') {
    return (
      <>
        <PageHeader title={t('ai.title')} subtitle={t('ai.subtitle')} />
        <ProLock t={t} />
      </>
    )
  }

  const checks = await getGeoChecks()
  const cited = checks.filter((check) => check.cited).length
  const total = checks.length
  const byPlatform = PLATFORMS.map((platform) => {
    const rows = checks.filter((check) => check.platform === platform)
    return { platform, total: rows.length, cited: rows.filter((row) => row.cited).length }
  }).filter((row) => row.total > 0)

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <Radar className="size-3.5" aria-hidden="true" />
            <span>{t('nav.pro')}</span>
          </>
        }
        title={t('ai.title')}
        subtitle={t('ai.subtitle')}
      />

      <SectionCard title={t('ai.rate.title')} description={t('ai.rate.note')} bodyClassName="p-5 sm:p-6">
        <div className="flex flex-col items-center gap-7 lg:flex-row lg:items-center lg:gap-10">
          <CitationRing cited={cited} total={total} caption={t('ai.rate.cited')} />

          <div className="w-full flex-1">
            <p className="mb-3 text-xs font-semibold text-muted-foreground">{t('ai.byPlatform')}</p>
            <ul className="flex flex-col gap-3.5">
              {byPlatform.map((row) => {
                const share = row.total > 0 ? Math.round((row.cited / row.total) * 100) : 0
                return (
                  <li key={row.platform} className="flex items-center gap-3">
                    <span className="w-36 shrink-0 truncate text-sm font-medium text-foreground sm:w-44">
                      {t(`ai.platform.${row.platform}`)}
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted" role="presentation">
                      <div
                        className={row.cited > 0 ? 'h-full rounded-full bg-brand' : 'h-full rounded-full bg-border'}
                        style={{ width: `${Math.max(6, share)}%` }}
                      />
                    </div>
                    <span className="w-14 shrink-0 text-end font-display text-sm font-semibold tabular-nums text-foreground">
                      {row.cited}/{row.total}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </SectionCard>

      <section className="flex flex-col gap-4">
        <div>
          <h2 className="text-lg font-bold text-foreground sm:text-xl">{t('ai.prompts.title')}</h2>
          <p className="mt-1 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">{t('ai.prompts.desc')}</p>
        </div>

        {checks.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border px-5 py-8 text-center text-sm text-muted-foreground">
            {t('ai.empty')}
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {checks.map((check) => {
              const prompt = lang === 'en' && check.prompt_en ? check.prompt_en : check.prompt
              const excerpt = lang === 'en' && check.excerpt_en ? check.excerpt_en : check.excerpt
              return (
                <article
                  key={check.id}
                  className="flex h-full flex-col gap-3.5 rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 rounded-full bg-ink px-2.5 py-1 text-[11px] font-medium leading-none text-white">
                      {t(`ai.platform.${check.platform}`)}
                    </span>
                    {check.cited ? (
                      <Pill tone="success" className="px-2.5 py-1.5">
                        <CheckCircle2 className="size-3.5" aria-hidden="true" />
                        {t('ai.cited')}
                      </Pill>
                    ) : (
                      <Pill tone="warning" className="px-2.5 py-1.5">
                        <Clock className="size-3.5" aria-hidden="true" />
                        {t('ai.notCited')}
                      </Pill>
                    )}
                  </div>

                  <h3 className="text-pretty text-[15px] font-semibold leading-relaxed text-foreground">
                    <span aria-hidden="true" className="text-muted-foreground">
                      «
                    </span>
                    {prompt}
                    <span aria-hidden="true" className="text-muted-foreground">
                      »
                    </span>
                  </h3>

                  <div className="flex-1 rounded-xl bg-muted/60 p-3.5">
                    <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                      <Quote className="size-3" aria-hidden="true" />
                      {t('ai.excerpt')}
                    </p>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-foreground/85">{excerpt}</p>
                  </div>

                  <p className="text-[11px] text-muted-foreground">
                    {t('ai.checked')}: {formatDate(check.checked_at, lang)}
                  </p>
                </article>
              )
            })}
          </div>
        )}

        <p className="text-xs leading-relaxed text-muted-foreground">{t('ai.improvingNote')}</p>
      </section>
    </>
  )
}
