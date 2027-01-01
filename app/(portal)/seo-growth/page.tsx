import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, BadgeCheck, MapPin, Star, Target, Trophy } from 'lucide-react'
import { Pill, type PillTone } from '@/components/portal/pill'
import { ProLock } from '@/components/portal/pro-lock'
import { PageHeader, SectionCard } from '@/components/portal/section'
import { domainPath, formatNumber } from '@/lib/format'
import { getI18n } from '@/lib/i18n-server'
import { getGeoChecks, getQuickWins } from '@/lib/repo'
import { requireSession } from '@/lib/session'
import type { QuickWinStatus } from '@/lib/types'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t('meta.seoGrowth') }
}

const STATUS_TONE: Record<QuickWinStatus, PillTone> = {
  in_progress: 'warning',
  optimized: 'navy',
  page_one: 'success',
}

export default async function SeoGrowthPage() {
  const session = await requireSession()
  const { t, lang } = await getI18n()

  if (session.workspace.plan !== 'pro') {
    return (
      <>
        <PageHeader title={t('seo.title')} subtitle={t('seo.subtitle')} />
        <ProLock t={t} />
      </>
    )
  }

  const [quickWins, geoChecks] = await Promise.all([getQuickWins(), getGeoChecks()])
  const workspace = session.workspace

  const promoted = quickWins.filter((win) => win.status === 'page_one' || win.position < 10.5)
  const onDeck = quickWins
    .filter((win) => !promoted.includes(win))
    .sort((a, b) => b.impressions - a.impressions)

  const citedCount = geoChecks.filter((check) => check.cited).length
  const geoTotal = geoChecks.length

  const benchmark = [
    { label: t('seo.bench.r1'), ardon: formatNumber(workspace.total_pages), market: t('seo.bench.marketR1') },
    { label: t('seo.bench.r2'), ardon: `${workspace.pagespeed_ar}–${workspace.pagespeed_en}`, market: t('seo.bench.marketR2') },
    { label: t('seo.bench.r3'), ardon: t('seo.bench.yes'), market: t('seo.bench.marketR3') },
    {
      label: t('seo.bench.r4'),
      ardon: geoTotal > 0 ? t('seo.bench.r4v', { cited: citedCount, total: geoTotal }) : '—',
      market: t('seo.bench.marketR4'),
    },
  ]

  const roundedRating = Math.round(workspace.gbp_rating)

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <Target className="size-3.5" aria-hidden="true" />
            <span>{t('nav.pro')}</span>
          </>
        }
        title={t('seo.title')}
        subtitle={t('seo.subtitle')}
      />

      {/* Quick wins */}
      <SectionCard title={t('seo.qw.title')} description={t('seo.qw.desc')}>
        {promoted.length > 0 ? (
          <div className="flex items-start gap-2.5 border-b border-border/70 bg-success-soft px-5 py-3 sm:px-6">
            <Trophy className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
            <p className="text-[13px] leading-relaxed text-success">
              <span className="font-semibold">{t('seo.qw.promoted')}</span>{' '}
              {promoted.map((win, index) => (
                <span key={win.id}>
                  {index > 0 ? '، ' : ''}
                  <span className="font-semibold">«{win.keyword}»</span> ({win.position.toFixed(1)})
                </span>
              ))}
            </p>
          </div>
        ) : null}

        {onDeck.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-muted-foreground">{t('seo.qw.empty')}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] table-fixed text-sm">
              <thead>
                <tr className="border-b border-border/70 text-xs text-muted-foreground">
                  <th className="px-5 py-3 text-start font-medium sm:px-6">{t('seo.qw.keyword')}</th>
                  <th className="w-[190px] px-3 py-3 text-start font-medium">{t('seo.qw.page')}</th>
                  <th className="w-[120px] px-3 py-3 text-start font-medium">{t('seo.qw.position')}</th>
                  <th className="w-[112px] px-3 py-3 text-end font-medium">{t('seo.qw.impressions')}</th>
                  <th className="w-[210px] px-5 py-3 text-start font-medium sm:px-6">{t('seo.qw.status')}</th>
                </tr>
              </thead>
              <tbody>
                {onDeck.map((win) => (
                  <tr key={win.id} className="border-b border-border/50 transition-colors last:border-0 hover:bg-muted/40">
                    <td className="px-5 py-3.5 sm:px-6">
                      <p className="font-semibold leading-snug text-foreground">{win.keyword}</p>
                    </td>
                    <td className="px-3 py-3.5">
                      <a
                        href={win.target_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        dir="ltr"
                        className="inline-flex max-w-full items-center gap-1 font-mono text-[12px] text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <span className="truncate">{domainPath(win.target_url)}</span>
                        <ArrowUpRight className="size-3 shrink-0" aria-hidden="true" />
                      </a>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-base font-semibold tabular-nums text-foreground">
                          {win.position.toFixed(1)}
                        </span>
                        <span className="relative hidden h-1 w-10 overflow-hidden rounded-full bg-muted sm:inline-block" aria-hidden="true">
                          <span
                            className="absolute inset-y-0 start-0 rounded-full bg-brand/70"
                            style={{ width: `${Math.max(8, Math.min(100, (win.position / 20) * 100))}%` }}
                          />
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-end font-display tabular-nums text-foreground">
                      {formatNumber(win.impressions)}
                    </td>
                    <td className="px-5 py-3.5 sm:px-6">
                      <Pill tone={STATUS_TONE[win.status]} className="max-w-full whitespace-normal text-start leading-relaxed">
                        {t(`seo.qw.${win.status}`)}
                      </Pill>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {/* GBP + competitor benchmark */}
      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard
          title={t('seo.gbp.title')}
          icon={<MapPin className="size-4" aria-hidden="true" />}
          bodyClassName="flex flex-col gap-5 p-5 sm:p-6"
          className="h-full"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-display text-[40px] font-semibold leading-none tabular-nums text-foreground">
                {workspace.gbp_rating.toFixed(1)}
              </p>
              <div className="mt-2 flex items-center gap-1" aria-label={`${workspace.gbp_rating} / 5`}>
                {[1, 2, 3, 4, 5].map((value) => (
                  <Star
                    key={value}
                    className={value <= roundedRating ? 'size-4 fill-warning text-warning' : 'size-4 text-border'}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <p className="mt-1.5 text-sm text-muted-foreground">
                <span className="font-display font-semibold tabular-nums text-foreground">
                  {formatNumber(workspace.gbp_reviews)}
                </span>{' '}
                {t('seo.gbp.reviews')}
              </p>
            </div>
            <Pill tone="success" className="px-2.5 py-1.5">
              <BadgeCheck className="size-3.5" aria-hidden="true" />
              {t('seo.gbp.statusOk')}
            </Pill>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border/70 bg-muted/40 p-3.5">
              <p className="text-xs text-muted-foreground">{t('seo.gbp.status')}</p>
              <p className="mt-1 text-sm font-semibold text-foreground">{t('seo.gbp.statusOk')}</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-muted/40 p-3.5">
              <p className="text-xs text-muted-foreground">{t('seo.gbp.updates')}</p>
              <p className="mt-1 font-display text-sm font-semibold tabular-nums text-foreground">
                {formatNumber(workspace.gbp_monthly_updates)} {t('seo.gbp.updatesUnit')}
              </p>
            </div>
          </div>

          <div className="mt-auto flex flex-col gap-3 rounded-xl bg-ink p-4 text-white sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[13px] leading-relaxed text-sidebar-muted">{t('seo.gbp.note')}</p>
            <Link
              href="/social-hub"
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-lg bg-white px-3 text-xs font-semibold text-ink transition-colors hover:bg-white/90"
            >
              {t('seo.gbp.openSocial')}
              <ArrowUpRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
            </Link>
          </div>
        </SectionCard>

        <SectionCard
          title={t('seo.bench.title')}
          icon={<Target className="size-4" aria-hidden="true" />}
          bodyClassName="p-5 sm:p-6"
          className="h-full"
        >
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/70 text-xs text-muted-foreground">
                <th className="pb-2.5 text-start font-medium">{t('seo.bench.criterion')}</th>
                <th className="pb-2.5 text-start font-medium text-brand-strong">{t('seo.bench.ardon')}</th>
                <th className="pb-2.5 text-start font-medium">{t('seo.bench.market')}</th>
              </tr>
            </thead>
            <tbody>
              {benchmark.map((row) => (
                <tr key={row.label} className="border-b border-border/50 last:border-0">
                  <td className="py-3 pe-3 align-top text-[13px] leading-relaxed text-muted-foreground">{row.label}</td>
                  <td className="py-3 pe-3 align-top text-[13px] font-semibold leading-relaxed text-foreground">{row.ardon}</td>
                  <td className="py-3 align-top text-[13px] leading-relaxed text-muted-foreground" dir={lang === 'en' ? 'ltr' : 'rtl'}>
                    {row.market}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">{t('seo.bench.note')}</p>
        </SectionCard>
      </div>
    </>
  )
}
