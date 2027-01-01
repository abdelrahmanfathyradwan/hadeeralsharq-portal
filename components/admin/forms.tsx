'use client'

import { AlertCircle, CheckCircle2, RefreshCw, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useActionState, useState, useTransition, type ReactNode } from 'react'
import { useI18n } from '@/components/i18n-provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import {
  addArticleAction,
  addGeoCheckAction,
  addQuickWinAction,
  addReportAction,
  addSocialPostAction,
  updateSiteHealthAction,
} from '@/lib/actions/admin'
import { toISODate } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { ActionState, Workspace } from '@/lib/types'

const INPUT_CLASS = 'h-10 px-3 text-sm'

function Field({
  label,
  children,
  className,
}: {
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <label className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  )
}

function CheckField({ name, label, defaultChecked = false }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="size-4 cursor-pointer accent-[var(--brand)]"
      />
      {label}
    </label>
  )
}

function Feedback({ state, okKey = 'admin.created' }: { state: ActionState; okKey?: string }) {
  const { t } = useI18n()
  if (!state) return null
  if (state.ok) {
    return (
      <span role="status" className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
        <CheckCircle2 className="size-3.5" aria-hidden="true" />
        {t(okKey)}
      </span>
    )
  }
  if (state.error) {
    return (
      <span role="alert" className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-strong">
        <AlertCircle className="size-3.5" aria-hidden="true" />
        {t(state.error)}
      </span>
    )
  }
  return null
}

function SubmitButton({ pending, label }: { pending: boolean; label: string }) {
  return (
    <Button
      type="submit"
      disabled={pending}
      className="h-10 rounded-xl bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-strong"
    >
      {pending ? `${label}…` : label}
    </Button>
  )
}

/* ------------------------------------------------------------------ site health */

export function SiteHealthForm({ workspace }: { workspace: Workspace }) {
  const { t } = useI18n()
  const [state, formAction, pending] = useActionState(updateSiteHealthAction, null)

  const formKey = [
    workspace.indexed_pages,
    workspace.total_pages,
    workspace.pagespeed_ar,
    workspace.pagespeed_en,
    workspace.gbp_rating,
    workspace.gbp_reviews,
    workspace.gbp_monthly_updates,
  ].join('-')

  return (
    <form
      key={formKey}
      action={formAction}
      className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-4"
    >
      <Field label={t('admin.workspace.indexed')}>
        <Input name="indexed_pages" type="number" min={0} max={100000} defaultValue={workspace.indexed_pages} dir="ltr" className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.workspace.total')}>
        <Input name="total_pages" type="number" min={1} max={100000} defaultValue={workspace.total_pages} dir="ltr" className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.workspace.speedAr')}>
        <Input name="pagespeed_ar" type="number" min={0} max={100} defaultValue={workspace.pagespeed_ar} dir="ltr" className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.workspace.speedEn')}>
        <Input name="pagespeed_en" type="number" min={0} max={100} defaultValue={workspace.pagespeed_en} dir="ltr" className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.workspace.gbpRating')}>
        <Input name="gbp_rating" type="number" min={0} max={5} step={0.1} defaultValue={workspace.gbp_rating} dir="ltr" className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.workspace.gbpReviews')}>
        <Input name="gbp_reviews" type="number" min={0} max={1000000} defaultValue={workspace.gbp_reviews} dir="ltr" className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.workspace.gbpUpdates')}>
        <Input name="gbp_monthly_updates" type="number" min={0} max={100} defaultValue={workspace.gbp_monthly_updates} dir="ltr" className={INPUT_CLASS} />
      </Field>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-4">
        <SubmitButton pending={pending} label={t('admin.save')} />
        <Feedback state={state} okKey="admin.saved" />
      </div>
    </form>
  )
}

/* ------------------------------------------------------------------ sync */

export function SyncNowButton({ demo, configured }: { demo: boolean; configured: boolean }) {
  const { t } = useI18n()
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [result, setResult] = useState<{ status: string; message: string } | null>(null)

  async function run() {
    setResult(null)
    try {
      const response = await fetch('/api/sync-metrics', { method: 'POST' })
      const data = (await response.json().catch(() => ({}))) as { status?: string; message?: string }
      if (!response.ok) {
        setResult({ status: 'error', message: data.message || t('admin.sync.failed') })
      } else {
        setResult({ status: data.status ?? 'success', message: data.message || '' })
      }
    } catch {
      setResult({ status: 'error', message: t('admin.sync.failed') })
    }
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button
          type="button"
          disabled={pending}
          onClick={() => startTransition(run)}
          className="h-10 w-fit rounded-xl bg-ink px-4 text-sm font-semibold text-white hover:bg-ink-raised"
        >
          <RefreshCw className={cn('size-4', pending && 'animate-spin')} aria-hidden="true" />
          {pending ? t('admin.sync.running') : t('admin.sync.button')}
        </Button>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {demo ? t('admin.sync.demoNote') : configured ? t('admin.sync.configured') : t('admin.sync.notConfigured')}
        </p>
      </div>
      {result ? (
        <p
          role="status"
          className={cn(
            'rounded-lg px-3 py-2 text-xs leading-relaxed',
            result.status === 'error'
              ? 'bg-brand-soft text-brand-strong'
              : result.status === 'skipped'
                ? 'bg-warning-soft text-warning'
                : 'bg-success-soft text-success',
          )}
        >
          {result.message || t('admin.sync.failed')}
        </p>
      ) : null}
    </div>
  )
}

/* ------------------------------------------------------------------ delete button */

export function DeleteButton({
  id,
  action,
  label,
}: {
  id: string
  action: (formData: FormData) => Promise<void>
  label?: string
}) {
  const { t } = useI18n()
  const [confirming, setConfirming] = useState(false)

  return (
    <form action={action} className="inline-flex items-center gap-1">
      <input type="hidden" name="id" value={id} />
      {confirming ? (
        <>
          <button
            type="submit"
            className="inline-flex h-8 items-center rounded-lg bg-brand px-2.5 text-xs font-semibold text-white hover:bg-brand-strong"
          >
            {t('admin.confirmDelete')}
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className="inline-flex h-8 items-center rounded-lg border border-border px-2.5 text-xs text-muted-foreground hover:bg-muted"
          >
            {t('admin.cancel')}
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          aria-label={label ?? t('admin.delete')}
          title={label ?? t('admin.delete')}
          className="inline-flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-brand/30 hover:bg-brand-soft hover:text-brand-strong"
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
        </button>
      )}
    </form>
  )
}

/* ------------------------------------------------------------------ articles */

export function AddArticleForm() {
  const { t } = useI18n()
  const [state, formAction, pending] = useActionState(addArticleAction, null)

  return (
    <form
      key={state?.ok ? 'reset' : 'form'}
      action={formAction}
      className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6"
    >
      <Field label={t('admin.articles.titleAr')}>
        <Input name="title_ar" required maxLength={240} className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.articles.titleEn')}>
        <Input name="title_en" maxLength={240} dir="ltr" className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.articles.url')}>
        <Input name="url" type="url" required placeholder="https://www.hadeer-alsharq.com/insights/..." dir="ltr" className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.articles.keyword')}>
        <Input name="keyword" required maxLength={160} className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.articles.lang')}>
        <Select name="lang" defaultValue="ar" className={INPUT_CLASS}>
          <option value="ar">{t('lang.ar')}</option>
          <option value="en">{t('lang.en')}</option>
        </Select>
      </Field>
      <Field label={t('admin.articles.type')}>
        <Select name="type" defaultValue="aeo_geo" className={INPUT_CLASS}>
          <option value="aeo_geo">{t('article.type.aeo_geo')}</option>
          <option value="guide">{t('article.type.guide')}</option>
        </Select>
      </Field>
      <Field label={t('admin.articles.date')}>
        <Input name="published_at" type="date" defaultValue={toISODate(new Date())} dir="ltr" className={INPUT_CLASS} />
      </Field>
      <div className="flex items-end pb-1">
        <CheckField name="published" label={t('admin.articles.publishNow')} defaultChecked />
      </div>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <SubmitButton pending={pending} label={t('admin.articles.add')} />
        <Feedback state={state} />
      </div>
    </form>
  )
}

/* ------------------------------------------------------------------ reports */

export function AddReportForm({ defaultMonthLabel }: { defaultMonthLabel: string }) {
  const { t } = useI18n()
  const [state, formAction, pending] = useActionState(addReportAction, null)

  return (
    <form key={state?.ok ? 'reset' : 'form'} action={formAction} className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
      <Field label={t('admin.reports.labelAr')}>
        <Input name="month_label" required maxLength={120} defaultValue={defaultMonthLabel} className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.reports.labelEn')}>
        <Input name="month_label_en" maxLength={120} dir="ltr" className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.reports.summaryAr')} className="sm:col-span-2">
        <Textarea name="summary_ar" required rows={3} maxLength={4000} className="px-3 py-2 text-sm" />
      </Field>
      <Field label={t('admin.reports.summaryEn')} className="sm:col-span-2">
        <Textarea name="summary_en" rows={3} maxLength={4000} dir="ltr" className="px-3 py-2 text-sm" />
      </Field>
      <Field label={`${t('admin.reports.highlights')} — ${t('admin.reports.highlightsHint')}`} className="sm:col-span-2">
        <Textarea
          name="highlights"
          required
          rows={4}
          placeholder={'فهرسة 31 صفحة جديدة | 31 new pages indexed\nنشر 4 مقالات | 4 articles published'}
          className="px-3 py-2 text-sm"
        />
      </Field>
      <Field label={t('admin.reports.nextAr')} className="sm:col-span-2">
        <Textarea name="next_steps_ar" rows={2} maxLength={4000} className="px-3 py-2 text-sm" />
      </Field>
      <Field label={t('admin.reports.nextEn')} className="sm:col-span-2">
        <Textarea name="next_steps_en" rows={2} maxLength={4000} dir="ltr" className="px-3 py-2 text-sm" />
      </Field>
      <p className="text-xs font-semibold text-foreground sm:col-span-2">{t('admin.reports.metrics')}</p>
      <Field label={t('admin.reports.impressions')}>
        <Input name="impressions" type="number" min={0} defaultValue={0} dir="ltr" className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.reports.clicks')}>
        <Input name="clicks" type="number" min={0} defaultValue={0} dir="ltr" className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.reports.users')}>
        <Input name="users" type="number" min={0} defaultValue={0} dir="ltr" className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.reports.sessions')}>
        <Input name="sessions" type="number" min={0} defaultValue={0} dir="ltr" className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.reports.leads')}>
        <Input name="leads" type="number" min={0} defaultValue={0} dir="ltr" className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.reports.position')}>
        <Input name="avg_position" type="number" min={0} max={100} step={0.1} defaultValue={0} dir="ltr" className={INPUT_CLASS} />
      </Field>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <SubmitButton pending={pending} label={t('admin.reports.add')} />
        <Feedback state={state} />
      </div>
    </form>
  )
}

/* ------------------------------------------------------------------ geo checks */

export function AddGeoCheckForm() {
  const { t } = useI18n()
  const [state, formAction, pending] = useActionState(addGeoCheckAction, null)

  return (
    <form key={state?.ok ? 'reset' : 'form'} action={formAction} className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
      <Field label={t('admin.geo.prompt')}>
        <Input name="prompt" required maxLength={400} className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.geo.promptEn')}>
        <Input name="prompt_en" maxLength={400} dir="ltr" className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.geo.platform')}>
        <Select name="platform" defaultValue="chatgpt" className={INPUT_CLASS}>
          <option value="chatgpt">{t('ai.platform.chatgpt')}</option>
          <option value="gemini">{t('ai.platform.gemini')}</option>
          <option value="perplexity">{t('ai.platform.perplexity')}</option>
          <option value="ai_overview">{t('ai.platform.ai_overview')}</option>
        </Select>
      </Field>
      <div className="flex items-end pb-2">
        <CheckField name="cited" label={t('admin.geo.cited')} />
      </div>
      <Field label={t('admin.geo.excerpt')} className="sm:col-span-2">
        <Textarea name="excerpt" required rows={3} maxLength={2000} className="px-3 py-2 text-sm" />
      </Field>
      <Field label={t('admin.geo.excerptEn')} className="sm:col-span-2">
        <Textarea name="excerpt_en" rows={2} maxLength={2000} dir="ltr" className="px-3 py-2 text-sm" />
      </Field>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <SubmitButton pending={pending} label={t('admin.geo.add')} />
        <Feedback state={state} />
      </div>
    </form>
  )
}

/* ------------------------------------------------------------------ quick wins */

export function AddQuickWinForm() {
  const { t } = useI18n()
  const [state, formAction, pending] = useActionState(addQuickWinAction, null)

  return (
    <form key={state?.ok ? 'reset' : 'form'} action={formAction} className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-4">
      <Field label={t('admin.quickwins.keyword')}>
        <Input name="keyword" required maxLength={160} className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.quickwins.targetUrl')} className="lg:col-span-2">
        <Input name="target_url" type="url" required placeholder="https://www.hadeer-alsharq.com/..." dir="ltr" className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.quickwins.position')}>
        <Input name="position" type="number" min={1} max={100} step={0.1} defaultValue={12} dir="ltr" className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.quickwins.impressions')}>
        <Input name="impressions" type="number" min={0} defaultValue={0} dir="ltr" className={INPUT_CLASS} />
      </Field>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-4">
        <SubmitButton pending={pending} label={t('admin.quickwins.add')} />
        <Feedback state={state} />
      </div>
    </form>
  )
}

/* ------------------------------------------------------------------ social posts */

export function AddSocialPostForm({ defaultMonthLabel }: { defaultMonthLabel: string }) {
  const { t } = useI18n()
  const [state, formAction, pending] = useActionState(addSocialPostAction, null)

  return (
    <form key={state?.ok ? 'reset' : 'form'} action={formAction} className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
      <Field label={t('admin.social.platform')}>
        <Select name="platform" defaultValue="instagram" className={INPUT_CLASS}>
          <option value="instagram">{t('social.platform.instagram')}</option>
          <option value="tiktok">{t('social.platform.tiktok')}</option>
          <option value="google_maps">{t('social.platform.google_maps')}</option>
          <option value="linkedin">{t('social.platform.linkedin')}</option>
          <option value="x">{t('social.platform.x')}</option>
        </Select>
      </Field>
      <Field label={t('admin.social.month')}>
        <Input name="month_label" required maxLength={80} defaultValue={defaultMonthLabel} className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.social.articleUrl')}>
        <Input name="article_url" type="url" required placeholder="https://www.hadeer-alsharq.com/insights/..." dir="ltr" className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.social.articleTitle')}>
        <Input name="article_title" maxLength={240} className={INPUT_CLASS} />
      </Field>
      <Field label={t('admin.social.copyText')} className="sm:col-span-2">
        <Textarea name="copy_text" required rows={4} maxLength={5000} className="px-3 py-2 text-sm" />
      </Field>
      <Field label={t('admin.social.copyTextEn')} className="sm:col-span-2">
        <Textarea name="copy_text_en" rows={3} maxLength={5000} dir="ltr" className="px-3 py-2 text-sm" />
      </Field>
      <div className="flex items-center">
        <CheckField name="is_published" label={t('admin.social.published')} />
      </div>
      <div className="flex flex-wrap items-center justify-end gap-3">
        <Feedback state={state} />
        <SubmitButton pending={pending} label={t('admin.social.add')} />
      </div>
    </form>
  )
}
