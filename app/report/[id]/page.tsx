import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'
import { PrintButton } from '@/components/portal/print-button'
import { formatDate, formatNumber, formatPosition } from '@/lib/format'
import { getI18n } from '@/lib/i18n-server'
import { getReport } from '@/lib/repo'
import { requireSession } from '@/lib/session'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t('meta.report') }
}

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSession()
  const { id } = await params
  const report = await getReport(id)
  if (!report) notFound()

  const { t, lang } = await getI18n()
  const label = lang === 'ar' ? report.month_label : report.month_label_en
  const summary = lang === 'ar' ? report.summary_ar : report.summary_en
  const nextSteps = lang === 'ar' ? report.next_steps_ar : report.next_steps_en

  const metrics: { label: string; value: string }[] = [
    { label: t('report.metric.impressions'), value: formatNumber(report.metrics.impressions) },
    { label: t('report.metric.clicks'), value: formatNumber(report.metrics.clicks) },
    { label: t('report.metric.users'), value: formatNumber(report.metrics.users) },
    { label: t('report.metric.sessions'), value: formatNumber(report.metrics.sessions) },
    { label: t('report.metric.leads'), value: formatNumber(report.metrics.leads) },
    { label: t('report.metric.position'), value: formatPosition(report.metrics.avg_position) },
  ]

  return (
    <div className="min-h-dvh bg-background py-6 print:bg-white print:py-0">
      <div className="print-hidden mx-auto mb-5 flex w-full max-w-3xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 print:hidden">
        <Link
          href="/content"
          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
          {t('report.back')}
        </Link>
        <PrintButton label={t('report.print')} />
      </div>

      <article className="mx-auto w-full max-w-3xl rounded-2xl border border-border bg-card px-6 py-8 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_24px_48px_-32px_rgba(15,23,42,0.3)] sm:px-12 sm:py-12 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
          <img
            src="/ardon-logo.png"
            alt={lang === 'ar' ? 'أرضون — Ardon' : 'Ardon — أرضون'}
            width={691}
            height={400}
            className="h-12 w-auto"
          />
          <div className="text-start sm:text-end">
            <p className="text-xs font-semibold tracking-wide text-brand-strong">{t('report.docTitle')}</p>
            <p className="mt-1 text-xl font-bold text-foreground">{label}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {t('brand.full')} · ardonoffice.com
            </p>
          </div>
        </header>

        <section className="print-avoid-break mt-7">
          <h2 className="text-sm font-bold text-foreground">{t('report.summary')}</h2>
          <p className="mt-2 text-[15px] leading-loose text-foreground/90">{summary}</p>
        </section>

        <section className="print-avoid-break mt-8">
          <h2 className="text-sm font-bold text-foreground">{t('report.metrics')}</h2>
          <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {metrics.map((metric) => (
              <div key={metric.label} className="rounded-xl border border-border bg-muted/40 px-4 py-3">
                <dt className="text-xs text-muted-foreground">{metric.label}</dt>
                <dd className="mt-1 font-display text-2xl font-semibold tabular-nums text-foreground">{metric.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="print-avoid-break mt-8">
          <h2 className="text-sm font-bold text-foreground">{t('report.highlights')}</h2>
          <ul className="mt-3 flex flex-col gap-2.5">
            {report.highlights.map((highlight, index) => (
              <li key={index} className="flex items-start gap-2.5 text-[15px] leading-relaxed text-foreground/90">
                <CheckCircle2 className="mt-1 size-4 shrink-0 text-success" aria-hidden="true" />
                <span>{highlight[lang] || highlight.ar}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="print-avoid-break mt-8 rounded-xl border border-border bg-muted/50 p-5">
          <h2 className="text-sm font-bold text-foreground">{t('report.next')}</h2>
          <p className="mt-2 text-[15px] leading-loose text-foreground/90">{nextSteps}</p>
        </section>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-[11px] text-muted-foreground">
          <span>{t('report.preparedBy')}</span>
          <span>
            {t('report.confidential')} · {formatDate(report.created_at, lang)}
          </span>
        </footer>
      </article>
    </div>
  )
}
