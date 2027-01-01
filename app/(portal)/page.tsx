import type { Metadata } from 'next'
import {
  Eye,
  MessageCircle,
  MousePointerClick,
  Phone,
  RefreshCw,
  Rocket,
  Send,
  TrendingUp,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { KpiCard } from '@/components/portal/kpi-card'
import { PerformanceChart } from '@/components/portal/performance-chart'
import { PlanBadge } from '@/components/portal/plan-badge'
import { ProBanner } from '@/components/portal/pro-lock'
import { RangeSwitcher } from '@/components/portal/range-switcher'
import { PageHeader, SectionCard } from '@/components/portal/section'
import { SiteHealthCard } from '@/components/portal/site-health-card'
import { TopPagesTable } from '@/components/portal/top-pages-table'
import { TrendBadge } from '@/components/portal/trend'
import { formatCtr, formatDateTime, formatNumber, formatPosition, toISODate } from '@/lib/format'
import { getI18n } from '@/lib/i18n-server'
import { LEAD_EVENTS, buildSummary, parseRange, type LeadEventKey } from '@/lib/metrics'
import { getDailyMetrics, getLatestSync, getTopPages } from '@/lib/repo'
import { requireSession } from '@/lib/session'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t('meta.overview') }
}

const LEAD_ICONS: Record<LeadEventKey, LucideIcon> = {
  click_whatsapp: MessageCircle,
  click_phone: Phone,
  cta_start_project: Rocket,
  generate_lead: Send,
}

export default async function OverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>
}) {
  const session = await requireSession()
  const { t, lang } = await getI18n()
  const params = await searchParams
  const range = parseRange(params.range)

  const [daily, topPages, latestSync] = await Promise.all([getDailyMetrics(), getTopPages(5), getLatestSync()])

  const summary = buildSummary(daily, range, toISODate(new Date()))
  const workspace = session.workspace
  const rangeLabel = t(range === 90 ? 'range.90' : 'range.30')

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <PlanBadge plan={workspace.plan} />
            <span>
              {t('overview.periodLabel')}: {rangeLabel}
            </span>
          </>
        }
        title={t('overview.greeting', { name: session.fullName })}
        subtitle={t('overview.subtitle', { range: rangeLabel })}
      >
        <RangeSwitcher
          range={range}
          ariaLabel={t('overview.periodLabel')}
          labels={{ 30: t('range.30'), 90: t('range.90') }}
        />
        {latestSync ? (
          <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs text-muted-foreground">
            <RefreshCw className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{t('overview.lastUpdate')}:</span>
            <span className="font-medium text-foreground">{formatDateTime(latestSync.synced_at, lang)}</span>
          </span>
        ) : null}
      </PageHeader>

      {/* Top KPI cards */}
      <section aria-label={t('meta.overview')} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={Eye}
          tone="navy"
          label={t('kpi.impressions.title')}
          value={formatNumber(summary.impressions)}
          delta={summary.impressionsDelta}
          hint={t('kpi.impressions.hint')}
          footer={
            <div className="flex items-center justify-between rounded-xl bg-muted/60 px-3 py-2 text-xs">
              <span className="text-muted-foreground">{lang === 'ar' ? 'المصدر' : 'Source'}</span>
              <span className="font-medium text-foreground">Google Search</span>
            </div>
          }
        />

        <KpiCard
          icon={MousePointerClick}
          label={t('kpi.clicks.title')}
          value={formatNumber(summary.clicks)}
          delta={summary.clicksDelta}
          hint={t('kpi.clicks.hint')}
          footer={
            <dl className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-muted/60 px-2.5 py-2">
                <dt className="text-[11px] text-muted-foreground">{t('kpi.clicks.ctr')}</dt>
                <dd className="mt-1 flex flex-wrap items-center gap-1 font-display text-sm font-semibold tabular-nums text-foreground">
                  {formatCtr(summary.ctr)}
                  <TrendBadge value={summary.ctrDelta} />
                </dd>
              </div>
              <div className="rounded-xl bg-muted/60 px-2.5 py-2">
                <dt className="text-[11px] text-muted-foreground">{t('kpi.clicks.position')}</dt>
                <dd className="mt-1 flex flex-wrap items-center gap-1 font-display text-sm font-semibold tabular-nums text-foreground">
                  {formatPosition(summary.avgPosition)}
                  <TrendBadge value={summary.positionDelta} kind="position" />
                </dd>
              </div>
            </dl>
          }
        />

        <KpiCard
          icon={Users}
          label={t('kpi.users.title')}
          value={formatNumber(summary.users)}
          delta={summary.usersDelta}
          hint={t('kpi.users.hint')}
          footer={
            <div className="flex items-center justify-between gap-2 rounded-xl bg-muted/60 px-3 py-2 text-xs">
              <span className="text-muted-foreground">{t('kpi.users.sessions')}</span>
              <span className="flex items-center gap-1.5 font-display text-sm font-semibold tabular-nums text-foreground">
                {formatNumber(summary.sessions)}
                <TrendBadge value={summary.sessionsDelta} />
              </span>
            </div>
          }
        />

        <KpiCard
          icon={MessageCircle}
          tone="brand"
          highlighted
          label={t('kpi.leads.title')}
          value={formatNumber(summary.leads)}
          delta={summary.leadsDelta}
          hint={t('kpi.leads.hint')}
          footer={
            <div className="flex items-center justify-between rounded-xl bg-brand-soft/80 px-3 py-2 text-xs">
              <span className="font-medium text-brand-strong">
                {lang === 'ar' ? 'تحويلات مباشرة' : 'Direct conversions'}
              </span>
              <span className="font-semibold text-brand-strong">GA4 Live</span>
            </div>
          }
        />
      </section>

      {/* Leads breakdown */}
      <SectionCard title={t('leads.title')} description={t('leads.desc')} bodyClassName="grid gap-4 p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-4">
        {LEAD_EVENTS.map((event) => {
          const Icon = LEAD_ICONS[event.key]
          const data = summary.leadEvents.find((item) => item.key === event.key)
          const value = data?.value ?? 0
          const share = data?.share ?? 0
          return (
            <div key={event.key} className="flex flex-col gap-3 rounded-xl border border-border/70 bg-muted/40 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-card text-foreground shadow-xs ring-1 ring-border">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="rounded-full bg-card px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-muted-foreground ring-1 ring-border">
                  {Math.round(share * 100)}% {t('leads.share')}
                </span>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold leading-none tabular-nums text-foreground">
                  {formatNumber(value)}
                </p>
                <p className="mt-1.5 text-sm text-foreground/85">{t(event.labelKey)}</p>
              </div>
              <div>
                <div className="h-1.5 overflow-hidden rounded-full bg-border" role="presentation">
                  <div className="h-full rounded-full bg-brand" style={{ width: `${Math.max(4, Math.round(share * 100))}%` }} />
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                  <span>
                    {Math.round(share * 100)}% {t('leads.share')}
                  </span>
                  <TrendBadge value={data?.delta ?? null} />
                </div>
              </div>
            </div>
          )
        })}
      </SectionCard>

      {/* Trend chart */}
      <SectionCard
        title={t('chart.title')}
        description={t('chart.desc', { range: rangeLabel })}
        icon={<TrendingUp className="size-4" aria-hidden="true" />}
        bodyClassName="pb-5"
      >
        <PerformanceChart
          data={summary.series}
          lang={lang}
          labels={{ impressions: t('chart.impressions'), clicks: t('chart.clicks'), leads: t('chart.leads') }}
        />
        <p className="mt-2 px-5 text-xs leading-relaxed text-muted-foreground sm:px-6">{t('chart.note')}</p>
      </SectionCard>

      {/* Top pages + Site health */}
      <div className="grid min-w-0 gap-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <TopPagesTable pages={topPages} lang={lang} t={t} />
        </div>
        <div className="min-w-0">
          <SiteHealthCard workspace={workspace} t={t} />
        </div>
      </div>

      {workspace.plan === 'basic' ? <ProBanner t={t} /> : null}
    </>
  )
}
