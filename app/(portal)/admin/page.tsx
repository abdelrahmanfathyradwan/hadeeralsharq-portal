import type { Metadata } from 'next'
import { ShieldCheck } from 'lucide-react'
import {
  AdminTabs,
  ArticlesPanel,
  GeoPanel,
  QuickWinsPanel,
  ReportsPanel,
  RequestsPanel,
  SocialPanel,
  SyncPanel,
  WorkspacePanel,
  parseAdminTab,
} from '@/components/admin/panels'
import { PageHeader } from '@/components/portal/section'
import { googleConfigured } from '@/lib/env'
import { formatMonthYear } from '@/lib/format'
import { getI18n } from '@/lib/i18n-server'
import { getArticles, getGeoChecks, getQuickWins, getReports, getRequests, getSocialPosts, getSyncLogs } from '@/lib/repo'
import { requireAdmin } from '@/lib/session'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t('meta.admin') }
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const session = await requireAdmin()
  const { t, lang } = await getI18n()
  const params = await searchParams
  const tab = parseAdminTab(params.tab)
  const defaultMonthLabel = formatMonthYear(new Date(), 'ar')

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            <span>{t('nav.section.admin')}</span>
          </>
        }
        title={t('admin.title')}
        subtitle={t('admin.subtitle')}
      />

      <AdminTabs active={tab} t={t} />

      {tab === 'workspace' ? <WorkspacePanel workspace={session.workspace} t={t} /> : null}
      {tab === 'sync' ? (
        <SyncPanel
          logs={await getSyncLogs(12)}
          demo={session.demo}
          configured={googleConfigured()}
          t={t}
          lang={lang}
        />
      ) : null}
      {tab === 'articles' ? <ArticlesPanel articles={await getArticles()} t={t} lang={lang} /> : null}
      {tab === 'reports' ? (
        <ReportsPanel
          reports={await getReports()}
          t={t}
          lang={lang}
          defaultMonthLabel={defaultMonthLabel}
        />
      ) : null}
      {tab === 'geo' ? <GeoPanel checks={await getGeoChecks()} t={t} lang={lang} /> : null}
      {tab === 'quickwins' ? <QuickWinsPanel quickWins={await getQuickWins()} t={t} /> : null}
      {tab === 'social' ? (
        <SocialPanel
          posts={await getSocialPosts()}
          t={t}
          defaultMonthLabel={defaultMonthLabel}
        />
      ) : null}
      {tab === 'requests' ? <RequestsPanel requests={await getRequests()} t={t} lang={lang} /> : null}
    </>
  )
}
