import type { Metadata } from 'next'
import Link from 'next/link'
import { BookOpen, ExternalLink, FileText, Sparkles } from 'lucide-react'
import { Pill } from '@/components/portal/pill'
import { ReportCard } from '@/components/portal/report-card'
import { PageHeader, SectionCard } from '@/components/portal/section'
import { formatDate, formatNumber, parseISODate, quarterLabel, startOfQuarter } from '@/lib/format'
import { getI18n } from '@/lib/i18n-server'
import { getArticles, getReports } from '@/lib/repo'
import { requireSession } from '@/lib/session'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t('meta.content') }
}

export default async function ContentPage() {
  const session = await requireSession()
  const { t, lang } = await getI18n()
  const [articles, reports] = await Promise.all([getArticles(), getReports()])

  const now = new Date()
  const quarterStart = startOfQuarter(now)
  const published = articles.filter(
    (article) => article.status === 'published' && article.published_at && parseISODate(article.published_at) >= quarterStart,
  )
  const countAr = published.filter((article) => article.lang === 'ar').length
  const countEn = published.filter((article) => article.lang === 'en').length
  const plan = session.workspace.plan
  const target = plan === 'pro' ? 30 : 18
  const quotaPercent = Math.min(100, Math.round((published.length / target) * 100))
  const remaining = Math.max(0, target - published.length)

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <FileText className="size-3.5" aria-hidden="true" />
            <span>{quarterLabel(now, lang)}</span>
          </>
        }
        title={t('content.title')}
        subtitle={t('content.subtitle')}
      />

      {/* Quarterly quota */}
      <SectionCard title={t('content.quota.title')} icon={<BookOpen className="size-4" aria-hidden="true" />} bodyClassName="p-5 sm:p-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center">
          <div>
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <p className="font-display text-[40px] font-semibold leading-none tabular-nums text-foreground">
                <bdi dir="ltr">
                  {formatNumber(published.length)}
                  <span className="text-xl font-medium text-muted-foreground"> / {formatNumber(target)}</span>
                </bdi>
              </p>
              <p className="ms-1 text-sm font-medium text-foreground/85">{t('content.quota.published')}</p>
            </div>
            <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-muted" role="presentation">
              <div className="h-full rounded-full bg-brand" style={{ width: `${Math.max(3, quotaPercent)}%` }} />
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
              {t('content.quota.remaining', { n: formatNumber(remaining) })} {t('content.quota.note')}
            </p>
            {plan === 'basic' ? (
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-brand-strong">
                <Sparkles className="size-3.5" aria-hidden="true" />
                {t('content.quota.proNote')}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border/70 bg-muted/40 p-4">
              <p className="text-xs text-muted-foreground">{t('health.ar')}</p>
              <p className="mt-1.5 font-display text-2xl font-semibold tabular-nums text-foreground">{formatNumber(countAr)}</p>
              <Pill tone="brand" className="mt-2">
                {t('lang.ar')}
              </Pill>
            </div>
            <div className="rounded-xl border border-border/70 bg-muted/40 p-4">
              <p className="text-xs text-muted-foreground">{t('health.en')}</p>
              <p className="mt-1.5 font-display text-2xl font-semibold tabular-nums text-foreground">{formatNumber(countEn)}</p>
              <Pill tone="navy" className="mt-2">
                {t('lang.en')}
              </Pill>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Published articles */}
      <SectionCard title={t('content.articles.title')} description={t('content.articles.desc')}>
        {articles.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-muted-foreground">{t('content.articles.empty')}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] table-fixed text-sm">
              <thead>
                <tr className="border-b border-border/70 text-xs text-muted-foreground">
                  <th className="px-5 py-3 text-start font-medium sm:px-6">{t('pages.page')}</th>
                  <th className="hidden w-[190px] px-3 py-3 text-start font-medium lg:table-cell">
                    {t('content.articles.keyword')}
                  </th>
                  <th className="w-[124px] px-3 py-3 text-start font-medium">{t('content.articles.type')}</th>
                  <th className="w-[64px] px-3 py-3 text-start font-medium">{t('content.articles.lang')}</th>
                  <th className="w-[128px] px-3 py-3 text-start font-medium">{t('content.articles.date')}</th>
                  <th className="w-[56px] px-3 py-3">
                    <span className="sr-only">{t('content.articles.view')}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {articles.map((article) => {
                  const title = lang === 'ar' ? article.title_ar : article.title_en
                  return (
                    <tr key={article.id} className="border-b border-border/50 transition-colors last:border-0 hover:bg-muted/40">
                      <td className="px-5 py-3.5 sm:px-6">
                        <p className="line-clamp-2 font-medium leading-snug text-foreground">{title}</p>
                        <p className="mt-1 truncate font-mono text-[11px] text-muted-foreground lg:hidden" dir="ltr">
                          {article.keyword}
                        </p>
                      </td>
                      <td className="hidden px-3 py-3.5 lg:table-cell">
                        <p className="line-clamp-2 break-words text-[12.5px] leading-snug text-muted-foreground">
                          {article.keyword}
                        </p>
                      </td>
                      <td className="px-3 py-3.5">
                        <Pill tone={article.type === 'guide' ? 'navy' : 'brand'} className="max-w-full">
                          <span className="truncate">
                            {t(article.type === 'guide' ? 'article.type.guide' : 'article.type.aeo_geo')}
                          </span>
                        </Pill>
                      </td>
                      <td className="px-3 py-3.5">
                        <Pill tone="outline" className="font-mono uppercase">
                          {article.lang}
                        </Pill>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-[13px] tabular-nums text-muted-foreground">
                        {article.published_at ? formatDate(article.published_at, lang) : t('article.status.draft')}
                      </td>
                      <td className="px-3 py-3.5 text-end">
                        <a
                          href={article.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${t('content.articles.view')}: ${title}`}
                          className="inline-flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                          <ExternalLink className="size-3.5" aria-hidden="true" />
                        </a>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {/* Monthly reports archive */}
      <section className="flex flex-col gap-4">
        <div>
          <h2 className="text-lg font-bold text-foreground sm:text-xl">{t('content.reports.title')}</h2>
          <p className="mt-1 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">{t('content.reports.desc')}</p>
        </div>
        {reports.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border px-5 py-8 text-center text-sm text-muted-foreground">
            {t('content.reports.empty')}
          </p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {reports.map((report) => (
              <ReportCard key={report.id} report={report} lang={lang} t={t} />
            ))}
          </div>
        )}
      </section>
    </>
  )
}
