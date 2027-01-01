'use server'

import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { demoId, getDemoStore } from '@/lib/demo-store'
import { isDemoMode } from '@/lib/env'
import { toISODate } from '@/lib/format'
import { APP_COOKIE_OPTIONS, DEMO_COOKIE, requireAdmin, serializeDemoSession } from '@/lib/session'
import { createAdminClient } from '@/lib/supabase/admin'
import type {
  ActionState,
  ArticleLang,
  ArticleType,
  GeoPlatform,
  Plan,
  QuickWinStatus,
  RequestStatus,
  SocialPlatform,
} from '@/lib/types'

function refresh() {
  revalidatePath('/admin')
  revalidatePath('/')
  revalidatePath('/content')
  revalidatePath('/ai-radar')
  revalidatePath('/seo-growth')
  revalidatePath('/social-hub')
  revalidatePath('/requests')
}

function raw(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

function text(formData: FormData, key: string, max = 2000): string {
  return raw(formData, key).slice(0, max)
}

function intField(formData: FormData, key: string, min: number, max: number, fallback: number): number {
  const value = raw(formData, key)
  if (!value) return fallback
  const parsed = Number.parseInt(value, 10)
  if (!Number.isFinite(parsed)) return fallback
  return Math.min(max, Math.max(min, parsed))
}

function floatField(formData: FormData, key: string, min: number, max: number, fallback: number): number {
  const value = raw(formData, key)
  if (!value) return fallback
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) return fallback
  return Math.min(max, Math.max(min, parsed))
}

function validUrl(value: string): string | null {
  if (!/^https?:\/\/\S+\.\S+/.test(value)) return null
  return value.slice(0, 600)
}

/* ------------------------------------------------------------------ plan */

export async function setPlanAction(formData: FormData): Promise<void> {
  const session = await requireAdmin()
  const plan: Plan = formData.get('plan') === 'basic' ? 'basic' : 'pro'

  if (isDemoMode()) {
    getDemoStore().workspace.plan = plan
    const cookieStore = await cookies()
    cookieStore.set(DEMO_COOKIE, serializeDemoSession(session.role, plan), APP_COOKIE_OPTIONS)
  } else {
    try {
      const db = createAdminClient()
      const { error } = await db.from('workspaces').update({ plan }).eq('id', session.workspace.id)
      if (error) console.error('[ardon] set plan failed:', error.message)
    } catch (error) {
      console.error('[ardon] set plan threw:', error)
    }
  }

  refresh()
}

export async function updateSiteHealthAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await requireAdmin()
  const total = intField(formData, 'total_pages', 1, 100000, 0)
  if (total < 1) return { ok: false, error: 'admin.invalid' }

  const values = {
    indexed_pages: intField(formData, 'indexed_pages', 0, 100000, 0),
    total_pages: total,
    pagespeed_ar: intField(formData, 'pagespeed_ar', 0, 100, 0),
    pagespeed_en: intField(formData, 'pagespeed_en', 0, 100, 0),
    gbp_rating: Math.round(floatField(formData, 'gbp_rating', 0, 5, 0) * 10) / 10,
    gbp_reviews: intField(formData, 'gbp_reviews', 0, 1000000, 0),
    gbp_monthly_updates: intField(formData, 'gbp_monthly_updates', 0, 100, 0),
  }

  if (isDemoMode()) {
    Object.assign(getDemoStore().workspace, values)
  } else {
    try {
      const db = createAdminClient()
      const { error } = await db.from('workspaces').update(values).eq('id', session.workspace.id)
      if (error) {
        console.error('[ardon] site health update failed:', error.message)
        return { ok: false, error: 'admin.error' }
      }
    } catch (error) {
      console.error('[ardon] site health update threw:', error)
      return { ok: false, error: 'admin.error' }
    }
  }

  refresh()
  return { ok: true }
}

/* ------------------------------------------------------------------ articles */

export async function addArticleAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin()
  const titleAr = text(formData, 'title_ar', 240)
  const titleEn = text(formData, 'title_en', 240) || titleAr
  const url = validUrl(text(formData, 'url', 600))
  const keyword = text(formData, 'keyword', 160)
  if (!titleAr || !url || !keyword) return { ok: false, error: 'admin.required' }

  const lang: ArticleLang = formData.get('lang') === 'en' ? 'en' : 'ar'
  const type: ArticleType = formData.get('type') === 'guide' ? 'guide' : 'aeo_geo'
  const status = formData.get('published') === 'on' ? 'published' : 'draft'
  const dateRaw = text(formData, 'published_at', 10)
  const publishedAt = /^\d{4}-\d{2}-\d{2}$/.test(dateRaw) ? dateRaw : toISODate(new Date())

  if (isDemoMode()) {
    getDemoStore().articles.unshift({
      id: demoId('article'),
      title_ar: titleAr,
      title_en: titleEn,
      url,
      keyword,
      lang,
      type,
      status,
      published_at: publishedAt,
    })
  } else {
    try {
      const db = createAdminClient()
      const { error } = await db.from('articles').insert({
        title_ar: titleAr,
        title_en: titleEn,
        url,
        keyword,
        lang,
        type,
        status,
        published_at: publishedAt,
      })
      if (error) {
        console.error('[ardon] add article failed:', error.message)
        return { ok: false, error: 'admin.error' }
      }
    } catch (error) {
      console.error('[ardon] add article threw:', error)
      return { ok: false, error: 'admin.error' }
    }
  }

  refresh()
  return { ok: true }
}

export async function toggleArticleStatusAction(formData: FormData): Promise<void> {
  await requireAdmin()
  const id = text(formData, 'id', 80)
  if (!id) return

  if (isDemoMode()) {
    const article = getDemoStore().articles.find((item) => item.id === id)
    if (article) article.status = article.status === 'published' ? 'draft' : 'published'
  } else {
    try {
      const db = createAdminClient()
      const { data } = await db.from('articles').select('status').eq('id', id).maybeSingle()
      if (data) {
        const next = data.status === 'published' ? 'draft' : 'published'
        const { error } = await db.from('articles').update({ status: next }).eq('id', id)
        if (error) console.error('[ardon] toggle article failed:', error.message)
      }
    } catch (error) {
      console.error('[ardon] toggle article threw:', error)
    }
  }

  refresh()
}

export async function deleteArticleAction(formData: FormData): Promise<void> {
  await requireAdmin()
  const id = text(formData, 'id', 80)
  if (!id) return

  if (isDemoMode()) {
    const store = getDemoStore()
    store.articles = store.articles.filter((item) => item.id !== id)
  } else {
    try {
      const db = createAdminClient()
      const { error } = await db.from('articles').delete().eq('id', id)
      if (error) console.error('[ardon] delete article failed:', error.message)
    } catch (error) {
      console.error('[ardon] delete article threw:', error)
    }
  }

  refresh()
}

/* ------------------------------------------------------------------ monthly reports */

function parseHighlights(value: string) {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 8)
    .map((line) => {
      const [arPart, ...rest] = line.split('|')
      const ar = (arPart ?? '').trim().slice(0, 300)
      const en = rest.join('|').trim().slice(0, 300)
      return { ar, en: en || ar }
    })
    .filter((item) => item.ar)
}

export async function addReportAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin()
  const monthLabel = text(formData, 'month_label', 120)
  const monthLabelEn = text(formData, 'month_label_en', 120) || monthLabel
  const summaryAr = text(formData, 'summary_ar', 4000)
  const summaryEn = text(formData, 'summary_en', 4000) || summaryAr
  const nextAr = text(formData, 'next_steps_ar', 4000)
  const nextEn = text(formData, 'next_steps_en', 4000) || nextAr
  const highlights = parseHighlights(String(formData.get('highlights') ?? ''))
  if (!monthLabel || !summaryAr || !highlights.length) return { ok: false, error: 'admin.required' }

  const metrics = {
    impressions: intField(formData, 'impressions', 0, 100000000, 0),
    clicks: intField(formData, 'clicks', 0, 100000000, 0),
    users: intField(formData, 'users', 0, 100000000, 0),
    sessions: intField(formData, 'sessions', 0, 100000000, 0),
    leads: intField(formData, 'leads', 0, 100000000, 0),
    avg_position: Math.round(floatField(formData, 'avg_position', 0, 100, 0) * 10) / 10,
  }

  if (isDemoMode()) {
    getDemoStore().reports.push({
      id: demoId('report'),
      month_label: monthLabel,
      month_label_en: monthLabelEn,
      summary_ar: summaryAr,
      summary_en: summaryEn,
      highlights,
      metrics,
      next_steps_ar: nextAr,
      next_steps_en: nextEn,
      created_at: new Date().toISOString(),
    })
  } else {
    try {
      const db = createAdminClient()
      const { error } = await db.from('monthly_reports').insert({
        month_label: monthLabel,
        month_label_en: monthLabelEn,
        summary_ar: summaryAr,
        summary_en: summaryEn,
        highlights_json: highlights,
        metrics_snapshot_json: metrics,
        next_steps_ar: nextAr,
        next_steps_en: nextEn,
      })
      if (error) {
        console.error('[ardon] add report failed:', error.message)
        return { ok: false, error: 'admin.error' }
      }
    } catch (error) {
      console.error('[ardon] add report threw:', error)
      return { ok: false, error: 'admin.error' }
    }
  }

  refresh()
  return { ok: true }
}

export async function deleteReportAction(formData: FormData): Promise<void> {
  await requireAdmin()
  const id = text(formData, 'id', 80)
  if (!id) return

  if (isDemoMode()) {
    const store = getDemoStore()
    store.reports = store.reports.filter((item) => item.id !== id)
  } else {
    try {
      const db = createAdminClient()
      const { error } = await db.from('monthly_reports').delete().eq('id', id)
      if (error) console.error('[ardon] delete report failed:', error.message)
    } catch (error) {
      console.error('[ardon] delete report threw:', error)
    }
  }

  refresh()
}

/* ------------------------------------------------------------------ geo checks */

const GEO_PLATFORMS: GeoPlatform[] = ['chatgpt', 'gemini', 'perplexity', 'ai_overview']

export async function addGeoCheckAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin()
  const prompt = text(formData, 'prompt', 400)
  const promptEn = text(formData, 'prompt_en', 400) || null
  const rawPlatform = text(formData, 'platform', 40)
  const platform = (GEO_PLATFORMS.includes(rawPlatform as GeoPlatform) ? rawPlatform : 'chatgpt') as GeoPlatform
  const cited = formData.get('cited') === 'on'
  const excerpt = text(formData, 'excerpt', 2000)
  const excerptEn = text(formData, 'excerpt_en', 2000) || null
  if (!prompt || !excerpt) return { ok: false, error: 'admin.required' }

  if (isDemoMode()) {
    getDemoStore().geoChecks.unshift({
      id: demoId('geo'),
      prompt,
      prompt_en: promptEn,
      platform,
      cited,
      excerpt,
      excerpt_en: excerptEn,
      checked_at: new Date().toISOString(),
    })
  } else {
    try {
      const db = createAdminClient()
      const { error } = await db
        .from('geo_checks')
        .insert({ prompt, prompt_en: promptEn, platform, cited, excerpt, excerpt_en: excerptEn })
      if (error) {
        console.error('[ardon] add geo check failed:', error.message)
        return { ok: false, error: 'admin.error' }
      }
    } catch (error) {
      console.error('[ardon] add geo check threw:', error)
      return { ok: false, error: 'admin.error' }
    }
  }

  refresh()
  return { ok: true }
}

export async function toggleGeoCitedAction(formData: FormData): Promise<void> {
  await requireAdmin()
  const id = text(formData, 'id', 80)
  if (!id) return

  if (isDemoMode()) {
    const check = getDemoStore().geoChecks.find((item) => item.id === id)
    if (check) check.cited = !check.cited
  } else {
    try {
      const db = createAdminClient()
      const { data } = await db.from('geo_checks').select('cited').eq('id', id).maybeSingle()
      if (data) {
        const { error } = await db.from('geo_checks').update({ cited: !data.cited }).eq('id', id)
        if (error) console.error('[ardon] toggle geo cited failed:', error.message)
      }
    } catch (error) {
      console.error('[ardon] toggle geo cited threw:', error)
    }
  }

  refresh()
}

export async function deleteGeoCheckAction(formData: FormData): Promise<void> {
  await requireAdmin()
  const id = text(formData, 'id', 80)
  if (!id) return

  if (isDemoMode()) {
    const store = getDemoStore()
    store.geoChecks = store.geoChecks.filter((item) => item.id !== id)
  } else {
    try {
      const db = createAdminClient()
      const { error } = await db.from('geo_checks').delete().eq('id', id)
      if (error) console.error('[ardon] delete geo check failed:', error.message)
    } catch (error) {
      console.error('[ardon] delete geo check threw:', error)
    }
  }

  refresh()
}

/* ------------------------------------------------------------------ quick wins */

const QUICK_WIN_STATUSES: QuickWinStatus[] = ['in_progress', 'optimized', 'page_one']

export async function addQuickWinAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin()
  const keyword = text(formData, 'keyword', 160)
  const targetUrl = validUrl(text(formData, 'target_url', 600))
  if (!keyword || !targetUrl) return { ok: false, error: 'admin.required' }
  const position = Math.round(floatField(formData, 'position', 1, 100, 15) * 100) / 100
  const impressions = intField(formData, 'impressions', 0, 100000000, 0)

  if (isDemoMode()) {
    getDemoStore().quickWins.unshift({
      id: demoId('quickwin'),
      keyword,
      target_url: targetUrl,
      position,
      impressions,
      status: 'in_progress',
    })
  } else {
    try {
      const db = createAdminClient()
      const { error } = await db
        .from('quick_wins')
        .insert({ keyword, target_url: targetUrl, position, impressions, status: 'in_progress' })
      if (error) {
        console.error('[ardon] add quick win failed:', error.message)
        return { ok: false, error: 'admin.error' }
      }
    } catch (error) {
      console.error('[ardon] add quick win threw:', error)
      return { ok: false, error: 'admin.error' }
    }
  }

  refresh()
  return { ok: true }
}

export async function updateQuickWinStatusAction(formData: FormData): Promise<void> {
  await requireAdmin()
  const id = text(formData, 'id', 80)
  const rawStatus = text(formData, 'status', 40)
  const status = (QUICK_WIN_STATUSES.includes(rawStatus as QuickWinStatus) ? rawStatus : 'in_progress') as QuickWinStatus
  if (!id) return

  if (isDemoMode()) {
    const win = getDemoStore().quickWins.find((item) => item.id === id)
    if (win) win.status = status
  } else {
    try {
      const db = createAdminClient()
      const { error } = await db.from('quick_wins').update({ status }).eq('id', id)
      if (error) console.error('[ardon] update quick win failed:', error.message)
    } catch (error) {
      console.error('[ardon] update quick win threw:', error)
    }
  }

  refresh()
}

export async function deleteQuickWinAction(formData: FormData): Promise<void> {
  await requireAdmin()
  const id = text(formData, 'id', 80)
  if (!id) return

  if (isDemoMode()) {
    const store = getDemoStore()
    store.quickWins = store.quickWins.filter((item) => item.id !== id)
  } else {
    try {
      const db = createAdminClient()
      const { error } = await db.from('quick_wins').delete().eq('id', id)
      if (error) console.error('[ardon] delete quick win failed:', error.message)
    } catch (error) {
      console.error('[ardon] delete quick win threw:', error)
    }
  }

  refresh()
}

/* ------------------------------------------------------------------ social posts */

const SOCIAL_PLATFORMS: SocialPlatform[] = ['instagram', 'tiktok', 'google_maps', 'linkedin', 'x']

export async function addSocialPostAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin()
  const rawPlatform = text(formData, 'platform', 40)
  const platform = (SOCIAL_PLATFORMS.includes(rawPlatform as SocialPlatform) ? rawPlatform : 'instagram') as SocialPlatform
  const monthLabel = text(formData, 'month_label', 80)
  const articleUrl = validUrl(text(formData, 'article_url', 600))
  const articleTitle = text(formData, 'article_title', 240) || null
  const copyText = text(formData, 'copy_text', 5000)
  const copyTextEn = text(formData, 'copy_text_en', 5000) || null
  const isPublished = formData.get('is_published') === 'on'
  if (!monthLabel || !articleUrl || !copyText) return { ok: false, error: 'admin.required' }

  if (isDemoMode()) {
    getDemoStore().socialPosts.unshift({
      id: demoId('social'),
      platform,
      copy_text: copyText,
      copy_text_en: copyTextEn,
      article_url: articleUrl,
      article_title: articleTitle,
      is_published: isPublished,
      month_label: monthLabel,
      created_at: new Date().toISOString(),
    })
  } else {
    try {
      const db = createAdminClient()
      const { error } = await db.from('social_posts').insert({
        platform,
        copy_text: copyText,
        copy_text_en: copyTextEn,
        article_url: articleUrl,
        article_title: articleTitle,
        is_published: isPublished,
        month_label: monthLabel,
      })
      if (error) {
        console.error('[ardon] add social post failed:', error.message)
        return { ok: false, error: 'admin.error' }
      }
    } catch (error) {
      console.error('[ardon] add social post threw:', error)
      return { ok: false, error: 'admin.error' }
    }
  }

  refresh()
  return { ok: true }
}

export async function toggleSocialPostAction(formData: FormData): Promise<void> {
  await requireAdmin()
  const id = text(formData, 'id', 80)
  if (!id) return

  if (isDemoMode()) {
    const post = getDemoStore().socialPosts.find((item) => item.id === id)
    if (post) post.is_published = !post.is_published
  } else {
    try {
      const db = createAdminClient()
      const { data } = await db.from('social_posts').select('is_published').eq('id', id).maybeSingle()
      if (data) {
        const { error } = await db.from('social_posts').update({ is_published: !data.is_published }).eq('id', id)
        if (error) console.error('[ardon] toggle social post failed:', error.message)
      }
    } catch (error) {
      console.error('[ardon] toggle social post threw:', error)
    }
  }

  refresh()
}

export async function deleteSocialPostAction(formData: FormData): Promise<void> {
  await requireAdmin()
  const id = text(formData, 'id', 80)
  if (!id) return

  if (isDemoMode()) {
    const store = getDemoStore()
    store.socialPosts = store.socialPosts.filter((item) => item.id !== id)
  } else {
    try {
      const db = createAdminClient()
      const { error } = await db.from('social_posts').delete().eq('id', id)
      if (error) console.error('[ardon] delete social post failed:', error.message)
    } catch (error) {
      console.error('[ardon] delete social post threw:', error)
    }
  }

  refresh()
}

/* ------------------------------------------------------------------ client requests */

const REQUEST_STATUSES: RequestStatus[] = ['new', 'in_progress', 'published']

export async function updateRequestStatusAction(formData: FormData): Promise<void> {
  await requireAdmin()
  const id = text(formData, 'id', 80)
  const rawStatus = text(formData, 'status', 40)
  const status = (REQUEST_STATUSES.includes(rawStatus as RequestStatus) ? rawStatus : 'new') as RequestStatus
  if (!id) return

  if (isDemoMode()) {
    const request = getDemoStore().requests.find((item) => item.id === id)
    if (request) request.status = status
  } else {
    try {
      const db = createAdminClient()
      const { error } = await db.from('client_requests').update({ status }).eq('id', id)
      if (error) console.error('[ardon] update request status failed:', error.message)
    } catch (error) {
      console.error('[ardon] update request status threw:', error)
    }
  }

  refresh()
}

export async function deleteRequestAction(formData: FormData): Promise<void> {
  await requireAdmin()
  const id = text(formData, 'id', 80)
  if (!id) return

  if (isDemoMode()) {
    const store = getDemoStore()
    store.requests = store.requests.filter((item) => item.id !== id)
  } else {
    try {
      const db = createAdminClient()
      const { error } = await db.from('client_requests').delete().eq('id', id)
      if (error) console.error('[ardon] delete request failed:', error.message)
    } catch (error) {
      console.error('[ardon] delete request threw:', error)
    }
  }

  refresh()
}
