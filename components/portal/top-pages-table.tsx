import { ExternalLink, MousePointerClick } from 'lucide-react'
import { SectionCard } from '@/components/portal/section'
import { domainPath, formatNumber } from '@/lib/format'
import type { Lang, Translator } from '@/lib/i18n'
import type { TopPage } from '@/lib/types'

export function TopPagesTable({ pages, lang, t }: { pages: TopPage[]; lang: Lang; t: Translator }) {
  return (
    <SectionCard
      title={t('pages.title')}
      description={t('pages.desc')}
      icon={<MousePointerClick className="size-4" aria-hidden="true" />}
      className="h-full"
    >
      {pages.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-muted-foreground">{t('pages.desc')}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[440px] table-fixed text-sm">
            <thead>
              <tr className="border-b border-border/70 text-xs text-muted-foreground">
                <th className="px-5 py-3 text-start font-medium sm:px-6">{t('pages.page')}</th>
                <th className="w-[68px] px-2 py-3 text-end font-medium sm:w-[80px] sm:px-3">{t('pages.sessions')}</th>
                <th className="hidden w-[96px] px-3 py-3 text-end font-medium sm:table-cell">{t('pages.clicks')}</th>
                <th className="w-[76px] px-2 py-3 text-end font-medium sm:w-[92px] sm:px-3">{t('pages.leads')}</th>
                <th className="w-[52px] px-3 py-3 sm:px-5">
                  <span className="sr-only">{t('common.external')}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pages.map((page) => (
                <tr key={page.id} className="border-b border-border/50 transition-colors last:border-0 hover:bg-muted/40">
                  <td className="px-5 py-3.5 sm:px-6">
                    <p className="truncate font-medium text-foreground">
                      {lang === 'ar' ? page.title_ar : page.title_en}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground" dir="ltr">
                      {domainPath(page.url)}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-2 py-3.5 text-end tabular-nums text-foreground sm:px-3">
                    {formatNumber(page.sessions)}
                  </td>
                  <td className="hidden whitespace-nowrap px-3 py-3.5 text-end tabular-nums text-foreground sm:table-cell">
                    {formatNumber(page.clicks)}
                  </td>
                  <td className="whitespace-nowrap px-2 py-3.5 text-end font-semibold tabular-nums text-brand-strong sm:px-3">
                    {formatNumber(page.leads)}
                  </td>
                  <td className="px-3 py-3.5 text-end sm:px-5">
                    <a
                      href={page.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${t('pages.open')}: ${lang === 'ar' ? page.title_ar : page.title_en}`}
                      title={t('pages.open')}
                      className="inline-flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  )
}
