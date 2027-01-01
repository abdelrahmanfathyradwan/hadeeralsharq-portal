import Link from 'next/link'
import { Check, ExternalLink } from 'lucide-react'
import type { ReactNode } from 'react'
import { AddArticleForm, AddGeoCheckForm, AddQuickWinForm, AddReportForm, AddSocialPostForm, DeleteButton, SiteHealthForm, SyncNowButton } from '@/components/admin/forms'
import { Pill } from '@/components/portal/pill'
import { SectionCard } from '@/components/portal/section'
import {
  deleteArticleAction,
  deleteGeoCheckAction,
  deleteQuickWinAction,
  deleteReportAction,
  deleteRequestAction,
  deleteSocialPostAction,
  setPlanAction,
  toggleArticleStatusAction,
  toggleGeoCitedAction,
  toggleSocialPostAction,
  updateQuickWinStatusAction,
  updateRequestStatusAction,
} from '@/lib/actions/admin'
import { domainPath, formatDate, formatDateTime, formatNumber } from '@/lib/format'
import type { Lang, Translator } from '@/lib/i18n'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import type {
  Article,
  ClientRequest,
  GeoCheck,
  MonthlyReport,
  Plan,
  QuickWin,
  RequestStatus,
  SocialPost,
  SyncLog,
  Workspace,
} from '@/lib/types'

export const ADMIN_TABS = [
  { key: 'workspace', labelKey: 'admin.tab.workspace' },
  { key: 'sync', labelKey: 'admin.tab.sync' },
  { key: 'articles', labelKey: 'admin.tab.articles' },
  { key: 'reports', labelKey: 'admin.tab.reports' },
  { key: 'geo', labelKey: 'admin.tab.geo' },
  { key: 'quickwins', labelKey: 'admin.tab.quickwins' },
  { key: 'social', labelKey: 'admin.tab.social' },
  { key: 'requests', labelKey: 'admin.tab.requests' },
] as const

export type AdminTab = (typeof ADMIN_TABS)[number]['key']

export function parseAdminTab(value: string | undefined): AdminTab {
  return ADMIN_TABS.some((tab) => tab.key === value) ? (value as AdminTab) : 'workspace'
}

export function AdminTabs({ active, t }: { active: AdminTab; t: Translator }) {
  return (
    <nav aria-label={t('admin.title')} className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
      {ADMIN_TABS.map((tab) => {
        const isActive = tab.key === active
        return (
          <Link
            key={tab.key}
            href={`/admin?tab=${tab.key}`}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'inline-flex h-9 shrink-0 items-center rounded-xl px-3.5 text-sm font-medium transition-colors',
              isActive ? 'bg-ink text-white' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            {t(tab.labelKey)}
          </Link>
        )
      })}
    </nav>
  )
}

function ActionButton({
  action,
  id,
  children,
}: {
  action: (formData: FormData) => Promise<void>
  id: string
  children: ReactNode
}) {
  return (
    <form action={action} className="inline-flex">
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="inline-flex h-8 items-center whitespace-nowrap rounded-lg border border-border px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
      >
        {children}
      </button>
    </form>
  )
}

function EmptyRow({ text }: { text: string }) {
  return <p className="px-5 py-8 text-center text-sm text-muted-foreground">{text}</p>
}

/* ------------------------------------------------------------------ workspace */

export function WorkspacePanel({ workspace, t }: { workspace: Workspace; t: Translator }) {
  const plans: Plan[] = ['basic', 'pro']
  const features: Record<Plan, string[]> = {
    basic: ['plan.basicList1', 'plan.basicList2', 'plan.basicList3'],
    pro: ['plan.proList1', 'plan.proList2', 'plan.proList3', 'plan.proList4'],
  }

  return (
    <div className="flex flex-col gap-6">
      <SectionCard
        title={t('admin.workspace.planTitle')}
        description={t('admin.workspace.planDesc')}
        bodyClassName="grid gap-4 p-5 sm:p-6 md:grid-cols-2"
      >
        {plans.map((plan) => {
          const current = workspace.plan === plan
          return (
            <div
              key={plan}
              className={cn(
                'flex flex-col rounded-2xl border p-5',
                current ? 'border-brand/30 bg-brand-soft/50' : 'border-border bg-card',
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-foreground">{t(`plan.${plan}`)}</h3>
                {current ? <Pill tone="brand">{t('admin.workspace.current')}</Pill> : null}
              </div>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {t(plan === 'basic' ? 'plan.basicPrice' : 'plan.proPrice')} ·{' '}
                {t(plan === 'basic' ? 'plan.basicMonthly' : 'plan.proMonthly')}
              </p>
              <ul className="mt-3 flex flex-1 flex-col gap-1.5 text-[13px] leading-relaxed text-foreground/85">
                {features[plan].map((key) => (
                  <li key={key} className="flex items-start gap-2">
                    <Check className="mt-1 size-3.5 shrink-0 text-success" aria-hidden="true" />
                    {t(key)}
                  </li>
                ))}
              </ul>
              {!current ? (
                <form action={setPlanAction} className="mt-4">
                  <input type="hidden" name="plan" value={plan} />
                  <Button
                    type="submit"
                    variant="outline"
                    className="h-9 w-full rounded-xl border-border bg-card text-xs font-semibold text-foreground hover:bg-muted"
                  >
                    {t('admin.workspace.activate')} {t(`plan.${plan}`)}
                  </Button>
                </form>
              ) : null}
            </div>
          )
        })}
      </SectionCard>

      <SectionCard title={t('admin.workspace.healthTitle')} description={t('admin.workspace.healthDesc')}>
        <SiteHealthForm workspace={workspace} />
      </SectionCard>
    </div>
  )
}

/* ------------------------------------------------------------------ sync */

export function SyncPanel({
  logs,
  demo,
  configured,
  t,
  lang,
}: {
  logs: SyncLog[]
  demo: boolean
  configured: boolean
  t: Translator
  lang: Lang
}) {
  return (
    <div className="flex flex-col gap-6">
      <SectionCard title={t('admin.sync.title')} description={t('admin.sync.desc')} bodyClassName="p-5 sm:p-6">
        <SyncNowButton demo={demo} configured={configured} />
      </SectionCard>

      <SectionCard title={t('admin.sync.logs')}>
        {logs.length === 0 ? (
          <EmptyRow text={t('admin.sync.empty')} />
        ) : (
          <ul className="flex flex-col divide-y divide-border/60">
            {logs.map((log) => (
              <li key={log.id} className="flex flex-wrap items-start gap-3 px-5 py-3.5 sm:px-6">
                <Pill tone={log.status === 'success' ? 'success' : log.status === 'skipped' ? 'warning' : 'brand'}>
                  {t(`admin.sync.${log.status}`)}
                </Pill>
                <p className="min-w-0 flex-1 text-[13px] leading-relaxed text-foreground/85">{log.message}</p>
                <span className="whitespace-nowrap text-[11px] tabular-nums text-muted-foreground">
                  {formatDateTime(log.synced_at, lang)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  )
}

/* ------------------------------------------------------------------ articles */

export function ArticlesPanel({ articles, t, lang }: { articles: Article[]; t: Translator; lang: Lang }) {
  return (
    <div className="flex flex-col gap-6">
      <SectionCard title={t('admin.articles.add')}>
        <AddArticleForm />
      </SectionCard>

      <SectionCard title={t('admin.tab.articles')}>
        {articles.length === 0 ? (
          <EmptyRow text={t('admin.empty.articles')} />
        ) : (
          <ul className="flex flex-col divide-y divide-border/60">
            {articles.map((article) => (
              <li key={article.id} className="flex flex-wrap items-start gap-3 px-5 py-3.5 sm:px-6">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium leading-snug text-foreground">
                    {lang === 'ar' ? article.title_ar : article.title_en}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
                    <span>{t(`article.type.${article.type}`)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t(article.lang === 'ar' ? 'lang.ar' : 'lang.en')}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.published_at ? formatDate(article.published_at, lang) : '—'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="max-w-[220px] truncate font-mono">{article.keyword}</span>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Pill tone={article.status === 'published' ? 'success' : 'neutral'}>
                    {t(article.status === 'published' ? 'article.status.published' : 'article.status.draft')}
                  </Pill>
                  <ActionButton action={toggleArticleStatusAction} id={article.id}>
                    {t('admin.articles.togglePublish')}
                  </ActionButton>
                  <DeleteButton id={article.id} action={deleteArticleAction} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  )
}

/* ------------------------------------------------------------------ reports */

export function ReportsPanel({
  reports,
  t,
  lang,
  defaultMonthLabel,
}: {
  reports: MonthlyReport[]
  t: Translator
  lang: Lang
  defaultMonthLabel: string
}) {
  return (
    <div className="flex flex-col gap-6">
      <SectionCard title={t('admin.reports.add')}>
        <AddReportForm defaultMonthLabel={defaultMonthLabel} />
      </SectionCard>

      <SectionCard title={t('content.reports.title')}>
        {reports.length === 0 ? (
          <EmptyRow text={t('admin.empty.reports')} />
        ) : (
          <ul className="flex flex-col divide-y divide-border/60">
            {reports.map((report) => (
              <li key={report.id} className="flex flex-wrap items-start gap-3 px-5 py-3.5 sm:px-6">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground">
                    {lang === 'ar' ? report.month_label : report.month_label_en}
                  </p>
                  <p className="mt-1 line-clamp-1 text-[13px] text-muted-foreground">
                    {lang === 'ar' ? report.summary_ar : report.summary_en}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/report/${report.id}`}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-border px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    {t('report.preview')}
                    <ExternalLink className="size-3" aria-hidden="true" />
                  </Link>
                  <DeleteButton id={report.id} action={deleteReportAction} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  )
}

/* ------------------------------------------------------------------ geo */

export function GeoPanel({ checks, t, lang }: { checks: GeoCheck[]; t: Translator; lang: Lang }) {
  return (
    <div className="flex flex-col gap-6">
      <SectionCard title={t('admin.geo.add')}>
        <AddGeoCheckForm />
      </SectionCard>

      <SectionCard title={t('ai.prompts.title')}>
        {checks.length === 0 ? (
          <EmptyRow text={t('admin.empty.geo')} />
        ) : (
          <ul className="flex flex-col divide-y divide-border/60">
            {checks.map((check) => (
              <li key={check.id} className="flex flex-wrap items-start gap-3 px-5 py-3.5 sm:px-6">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium leading-snug text-foreground">
                    {lang === 'ar' ? check.prompt : check.prompt_en || check.prompt}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {t(`ai.platform.${check.platform}`)} · {formatDate(check.checked_at, lang)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Pill tone={check.cited ? 'success' : 'warning'}>{t(check.cited ? 'ai.cited' : 'ai.notCited')}</Pill>
                  <ActionButton action={toggleGeoCitedAction} id={check.id}>
                    {t('admin.geo.toggleCited')}
                  </ActionButton>
                  <DeleteButton id={check.id} action={deleteGeoCheckAction} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  )
}

/* ------------------------------------------------------------------ quick wins */

export function QuickWinsPanel({ quickWins, t }: { quickWins: QuickWin[]; t: Translator }) {
  return (
    <div className="flex flex-col gap-6">
      <SectionCard title={t('admin.quickwins.add')}>
        <AddQuickWinForm />
      </SectionCard>

      <SectionCard title={t('admin.tab.quickwins')}>
        {quickWins.length === 0 ? (
          <EmptyRow text={t('admin.empty.quickwins')} />
        ) : (
          <ul className="flex flex-col divide-y divide-border/60">
            {quickWins.map((win) => (
              <li key={win.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5 sm:px-6">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground">{win.keyword}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    <span dir="ltr" className="font-mono">
                      {domainPath(win.target_url)}
                    </span>{' '}
                    · {t('seo.qw.position')}: {win.position.toFixed(1)} · {t('seo.qw.impressions')}:{' '}
                    {formatNumber(win.impressions)}
                  </p>
                </div>
                <form action={updateQuickWinStatusAction} className="flex items-center gap-1.5">
                  <input type="hidden" name="id" value={win.id} />
                  <Select
                    key={`${win.id}-${win.status}`}
                    name="status"
                    defaultValue={win.status}
                    className="h-8 w-auto px-2 text-xs"
                  >
                    <option value="in_progress">{t('seo.qw.in_progress')}</option>
                    <option value="optimized">{t('seo.qw.optimized')}</option>
                    <option value="page_one">{t('seo.qw.page_one')}</option>
                  </Select>
                  <button
                    type="submit"
                    className="inline-flex h-8 items-center whitespace-nowrap rounded-lg border border-border px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    {t('admin.quickwins.update')}
                  </button>
                </form>
                <DeleteButton id={win.id} action={deleteQuickWinAction} />
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  )
}

/* ------------------------------------------------------------------ social */

export function SocialPanel({
  posts,
  t,
  defaultMonthLabel,
}: {
  posts: SocialPost[]
  t: Translator
  defaultMonthLabel: string
}) {
  return (
    <div className="flex flex-col gap-6">
      <SectionCard title={t('admin.social.add')}>
        <AddSocialPostForm defaultMonthLabel={defaultMonthLabel} />
      </SectionCard>

      <SectionCard title={t('admin.tab.social')}>
        {posts.length === 0 ? (
          <EmptyRow text={t('admin.empty.social')} />
        ) : (
          <ul className="flex flex-col divide-y divide-border/60">
            {posts.map((post) => (
              <li key={post.id} className="flex flex-wrap items-start gap-3 px-5 py-3.5 sm:px-6">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-foreground">
                    {t(`social.platform.${post.platform}`)}
                    <span className="text-[11px] font-normal text-muted-foreground">{post.month_label}</span>
                  </p>
                  <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">{post.copy_text}</p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Pill tone={post.is_published ? 'success' : 'neutral'}>
                    {t(post.is_published ? 'social.published' : 'social.pending')}
                  </Pill>
                  <ActionButton action={toggleSocialPostAction} id={post.id}>
                    {t('admin.social.togglePublish')}
                  </ActionButton>
                  <DeleteButton id={post.id} action={deleteSocialPostAction} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  )
}

/* ------------------------------------------------------------------ requests */

export function RequestsPanel({
  requests,
  t,
  lang,
}: {
  requests: ClientRequest[]
  t: Translator
  lang: Lang
}) {
  return (
    <SectionCard title={t('admin.tab.requests')}>
      {requests.length === 0 ? (
        <EmptyRow text={t('admin.empty.requests')} />
      ) : (
        <ul className="flex flex-col divide-y divide-border/60">
          {requests.map((request) => (
            <li key={request.id} className="flex flex-wrap items-start gap-3 px-5 py-4 sm:px-6">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium leading-snug text-foreground">{request.title}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {t(`requests.type.${request.request_type}`)} · {formatDateTime(request.created_at, lang)}
                  {request.category ? ` · ${t(`requests.category.${request.category}`)}` : ''}
                  {request.scope ? ` · ${t(`requests.scope.${request.scope}`)}` : ''}
                </p>
                {request.notes ? (
                  <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">{request.notes}</p>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <form action={updateRequestStatusAction} className="flex items-center gap-1.5">
                  <input type="hidden" name="id" value={request.id} />
                  <Select
                    key={`${request.id}-${request.status}`}
                    name="status"
                    defaultValue={request.status as RequestStatus}
                    aria-label={t('admin.requests.status')}
                    className="h-8 w-auto px-2 text-xs"
                  >
                    <option value="new">{t('requests.status.new')}</option>
                    <option value="in_progress">{t('requests.status.in_progress')}</option>
                    <option value="published">{t('requests.status.published')}</option>
                  </Select>
                  <button
                    type="submit"
                    className="inline-flex h-8 items-center whitespace-nowrap rounded-lg border border-border px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    {t('admin.requests.update')}
                  </button>
                </form>
                <DeleteButton id={request.id} action={deleteRequestAction} label={t('admin.requests.delete')} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  )
}
