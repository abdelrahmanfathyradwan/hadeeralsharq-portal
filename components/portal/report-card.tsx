import Link from 'next/link'
import { Printer } from 'lucide-react'
import { formatDate, formatNumber } from '@/lib/format'
import type { Lang, Translator } from '@/lib/i18n'
import type { MonthlyReport } from '@/lib/types'

export function ReportCard({ report, lang, t }: { report: MonthlyReport; lang: Lang; t: Translator }) {
  const label = lang === 'ar' ? report.month_label : report.month_label_en
  const summary = lang === 'ar' ? report.summary_ar : report.summary_en
  const nextSteps = lang === 'ar' ? report.next_steps_ar : report.next_steps_en

  const tiles: { label: string; value: string }[] = [
    { label: t('report.metric.leads'), value: formatNumber(report.metrics.leads) },
    { label: t('report.metric.impressions'), value: formatNumber(report.metrics.impressions) },
    { label: t('report.metric.clicks'), value: formatNumber(report.metrics.clicks) },
  ]

  return (
    <article className="flex h-full flex-col rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_28px_-24px_rgba(15,23,42,0.25)]">
      <div className="border-b border-border/70 px-5 py-4">
        <p className="text-xs font-semibold text-brand-strong">{label}</p>
        <p className="mt-1 text-[11px] text-muted-foreground">
          {t('report.period')}: {formatDate(report.created_at, lang)}
        </p>
      </div>

      <div className="flex flex-1 flex-col gap-4 px-5 py-4">
        <p className="line-clamp-5 text-[13px] leading-relaxed text-foreground/90">{summary}</p>

        <div>
          <p className="text-xs font-semibold text-foreground">{t('report.highlights')}</p>
          <ul className="mt-2 flex flex-col gap-1.5">
            {report.highlights.slice(0, 3).map((highlight, index) => (
              <li key={index} className="flex items-start gap-2 text-[13px] leading-relaxed text-muted-foreground">
                <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                <span>{highlight[lang] || highlight.ar}</span>
              </li>
            ))}
          </ul>
        </div>

        <dl className="mt-auto grid grid-cols-3 gap-2">
          {tiles.map((tile) => (
            <div key={tile.label} className="rounded-lg bg-muted/60 px-2.5 py-2">
              <dt className="truncate text-[10px] text-muted-foreground">{tile.label}</dt>
              <dd className="mt-1 font-display text-base font-semibold tabular-nums text-foreground">{tile.value}</dd>
            </div>
          ))}
        </dl>

        <div className="rounded-xl bg-muted/60 p-3">
          <p className="text-xs font-semibold text-foreground">{t('report.next')}</p>
          <p className="mt-1 line-clamp-3 text-[13px] leading-relaxed text-muted-foreground">{nextSteps}</p>
        </div>
      </div>

      <div className="px-5 pb-5">
        <Link
          href={`/report/${report.id}`}
          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-card text-sm font-semibold text-foreground transition-colors hover:border-brand/30 hover:bg-brand-soft hover:text-brand-strong"
        >
          <Printer className="size-4" aria-hidden="true" />
          {t('report.preview')}
        </Link>
      </div>
    </article>
  )
}
