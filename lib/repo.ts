import { createClient } from '@/lib/supabase/server'
import { isDemoMode } from '@/lib/env'
import { getDemoStore } from '@/lib/demo-store'
import type {
  Article,
  ArticleLang,
  ArticleStatus,
  ArticleType,
  Bi,
  ClientRequest,
  DailyMetric,
  GeoCheck,
  GeoPlatform,
  LeadItem,
  LeadSource,
  LeadStatus,
  MonthlyReport,
  QuickWin,
  QuickWinStatus,
  RequestCategory,
  RequestScope,
  RequestStatus,
  RequestType,
  ReportMetrics,
  SocialPlatform,
  SocialPost,
  SyncLog,
  SyncStatus,
  TopPage,
  Workspace,
} from '@/lib/types'

/**
 * Static fallback used when the database is unreachable. Demo mode has its own
 * richer generator in lib/demo-data.ts.
 */
const FALLBACK_WORKSPACE: Workspace = {
  id: 'fallback-workspace',
  name: 'هدير الشرق للمقاولات العامة',
  domain: 'hadeer-alsharq.com',
  plan: 'basic',
  indexed_pages: 48,
  total_pages: 100,
  pagespeed_ar: 98,
  pagespeed_en: 100,
  gbp_rating: 4.5,
  gbp_reviews: 128,
  gbp_monthly_updates: 4,
}

function logError(scope: string, error: unknown) {
  console.error(`[ardon] ${scope}:`, error instanceof Error ? error.message : error)
}

function num(value: unknown, fallback = 0): number {
  const parsed = typeof value === 'string' ? Number(value) : typeof value === 'number' ? value : NaN
  return Number.isFinite(parsed) ? parsed : fallback
}

function mapWorkspace(row: Record<string, unknown>): Workspace {
  return {
    id: String(row.id),
    name: String(row.name ?? ''),
    domain: String(row.domain ?? ''),
    plan: row.plan === 'pro' ? 'pro' : 'basic',
    indexed_pages: num(row.indexed_pages),
    total_pages: num(row.total_pages),
    pagespeed_ar: num(row.pagespeed_ar),
    pagespeed_en: num(row.pagespeed_en),
    gbp_rating: num(row.gbp_rating),
    gbp_reviews: num(row.gbp_reviews),
    gbp_monthly_updates: num(row.gbp_monthly_updates),
  }
}

function mapDailyMetric(row: Record<string, unknown>): DailyMetric {
  return {
    date: String(row.date),
    impressions: num(row.impressions),
    clicks: num(row.clicks),
    ctr: num(row.ctr),
    avg_position: num(row.avg_position),
    users: num(row.users),
    sessions: num(row.sessions),
    click_whatsapp: num(row.click_whatsapp),
    click_phone: num(row.click_phone),
    cta_start_project: num(row.cta_start_project),
    click_service_card: num(row.click_service_card),
    generate_lead: num(row.generate_lead),
  }
}

function mapHighlights(value: unknown): Bi[] {
  if (!Array.isArray(value)) return []
  return value
    .map((item) => {
      if (typeof item === 'string') return { ar: item, en: item }
      if (item && typeof item === 'object') {
        const record = item as Record<string, unknown>
        const arText = typeof record.ar === 'string' ? record.ar : ''
        const enText = typeof record.en === 'string' ? record.en : ''
        return { ar: arText || enText, en: enText || arText }
      }
      return null
    })
    .filter((item): item is Bi => Boolean(item))
}

function mapReportMetrics(value: unknown): ReportMetrics {
  const record = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>
  return {
    impressions: num(record.impressions),
    clicks: num(record.clicks),
    users: num(record.users),
    sessions: num(record.sessions),
    leads: num(record.leads),
    avg_position: num(record.avg_position),
  }
}

function mapReport(row: Record<string, unknown>): MonthlyReport {
  return {
    id: String(row.id),
    month_label: String(row.month_label ?? ''),
    month_label_en: String(row.month_label_en ?? row.month_label ?? ''),
    summary_ar: String(row.summary_ar ?? ''),
    summary_en: String(row.summary_en ?? row.summary_ar ?? ''),
    highlights: mapHighlights(row.highlights_json),
    metrics: mapReportMetrics(row.metrics_snapshot_json),
    next_steps_ar: String(row.next_steps_ar ?? ''),
    next_steps_en: String(row.next_steps_en ?? row.next_steps_ar ?? ''),
    created_at: String(row.created_at ?? new Date().toISOString()),
  }
}

export async function getWorkspace(): Promise<Workspace | null> {
  if (isDemoMode()) return getDemoStore().workspace
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('workspaces')
      .select('*')
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle()
    if (error || !data) {
      if (error) logError('workspace read failed', error)
      return FALLBACK_WORKSPACE
    }
    return mapWorkspace(data)
  } catch (error) {
    logError('workspace read threw', error)
    return FALLBACK_WORKSPACE
  }
}

export async function getDailyMetrics(): Promise<DailyMetric[]> {
  if (isDemoMode()) return getDemoStore().dailyMetrics
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.from('daily_metrics').select('*').order('date', { ascending: true })
    if (error) {
      logError('daily_metrics read failed', error)
      return []
    }
    return (data ?? []).map(mapDailyMetric)
  } catch (error) {
    logError('daily_metrics read threw', error)
    return []
  }
}

export async function getTopPages(limit = 6): Promise<TopPage[]> {
  if (isDemoMode()) return getDemoStore().topPages.slice(0, limit)
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('top_pages')
      .select('*')
      .order('sessions', { ascending: false })
      .limit(limit)
    if (error) {
      logError('top_pages read failed', error)
      return []
    }
    return (data ?? []).map((row) => ({
      id: String(row.id),
      url: String(row.url ?? ''),
      title_ar: String(row.title_ar ?? ''),
      title_en: String(row.title_en ?? row.title_ar ?? ''),
      sessions: num(row.sessions),
      clicks: num(row.clicks),
      leads: num(row.leads),
    }))
  } catch (error) {
    logError('top_pages read threw', error)
    return []
  }
}

export async function getArticles(): Promise<Article[]> {
  if (isDemoMode()) {
    return [...getDemoStore().articles].sort((a, b) => (b.published_at ?? '').localeCompare(a.published_at ?? ''))
  }
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .order('published_at', { ascending: false, nullsFirst: false })
    if (error) {
      logError('articles read failed', error)
      return []
    }
    return (data ?? []).map((row) => ({
      id: String(row.id),
      title_ar: String(row.title_ar ?? ''),
      title_en: String(row.title_en ?? row.title_ar ?? ''),
      url: String(row.url ?? ''),
      keyword: String(row.keyword ?? ''),
      lang: (row.lang === 'en' ? 'en' : 'ar') as ArticleLang,
      type: (row.type === 'guide' ? 'guide' : 'aeo_geo') as ArticleType,
      status: (row.status === 'draft' ? 'draft' : 'published') as ArticleStatus,
      published_at: row.published_at ? String(row.published_at) : null,
    }))
  } catch (error) {
    logError('articles read threw', error)
    return []
  }
}

export async function getReports(): Promise<MonthlyReport[]> {
  if (isDemoMode()) return getDemoStore().reports
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.from('monthly_reports').select('*').order('created_at', { ascending: true })
    if (error) {
      logError('monthly_reports read failed', error)
      return []
    }
    return (data ?? []).map(mapReport)
  } catch (error) {
    logError('monthly_reports read threw', error)
    return []
  }
}

export async function getReport(id: string): Promise<MonthlyReport | null> {
  if (isDemoMode()) return getDemoStore().reports.find((report) => report.id === id) ?? null
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.from('monthly_reports').select('*').eq('id', id).maybeSingle()
    if (error || !data) {
      if (error) logError('monthly_report read failed', error)
      return null
    }
    return mapReport(data)
  } catch (error) {
    logError('monthly_report read threw', error)
    return null
  }
}

export async function getGeoChecks(): Promise<GeoCheck[]> {
  if (isDemoMode()) {
    return [...getDemoStore().geoChecks].sort((a, b) => b.checked_at.localeCompare(a.checked_at))
  }
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.from('geo_checks').select('*').order('checked_at', { ascending: false })
    if (error) {
      logError('geo_checks read failed', error)
      return []
    }
    return (data ?? []).map((row) => ({
      id: String(row.id),
      prompt: String(row.prompt ?? ''),
      prompt_en: row.prompt_en ? String(row.prompt_en) : null,
      platform: (['chatgpt', 'gemini', 'perplexity', 'ai_overview'].includes(String(row.platform))
        ? row.platform
        : 'chatgpt') as GeoPlatform,
      cited: Boolean(row.cited),
      excerpt: String(row.excerpt ?? ''),
      excerpt_en: row.excerpt_en ? String(row.excerpt_en) : null,
      checked_at: String(row.checked_at ?? new Date().toISOString()),
    }))
  } catch (error) {
    logError('geo_checks read threw', error)
    return []
  }
}

export async function getQuickWins(): Promise<QuickWin[]> {
  if (isDemoMode()) return [...getDemoStore().quickWins].sort((a, b) => b.impressions - a.impressions)
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.from('quick_wins').select('*').order('impressions', { ascending: false })
    if (error) {
      logError('quick_wins read failed', error)
      return []
    }
    return (data ?? []).map((row) => ({
      id: String(row.id),
      keyword: String(row.keyword ?? ''),
      target_url: String(row.target_url ?? ''),
      position: num(row.position),
      impressions: num(row.impressions),
      status: (['in_progress', 'optimized', 'page_one'].includes(String(row.status))
        ? row.status
        : 'in_progress') as QuickWinStatus,
    }))
  } catch (error) {
    logError('quick_wins read threw', error)
    return []
  }
}

export async function getSocialPosts(): Promise<SocialPost[]> {
  if (isDemoMode()) return [...getDemoStore().socialPosts].sort((a, b) => b.created_at.localeCompare(a.created_at))
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.from('social_posts').select('*').order('created_at', { ascending: false })
    if (error) {
      logError('social_posts read failed', error)
      return []
    }
    return (data ?? []).map((row) => ({
      id: String(row.id),
      platform: (['instagram', 'tiktok', 'google_maps', 'linkedin', 'x'].includes(String(row.platform))
        ? row.platform
        : 'instagram') as SocialPlatform,
      copy_text: String(row.copy_text ?? ''),
      copy_text_en: row.copy_text_en ? String(row.copy_text_en) : null,
      article_url: String(row.article_url ?? ''),
      article_title: row.article_title ? String(row.article_title) : null,
      is_published: Boolean(row.is_published),
      month_label: String(row.month_label ?? ''),
      created_at: String(row.created_at ?? new Date().toISOString()),
    }))
  } catch (error) {
    logError('social_posts read threw', error)
    return []
  }
}

export async function getRequests(): Promise<ClientRequest[]> {
  if (isDemoMode()) return [...getDemoStore().requests].sort((a, b) => b.created_at.localeCompare(a.created_at))
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('client_requests')
      .select('id, title, request_type, category, scope, notes, image_urls, status, created_at')
      .order('created_at', { ascending: false })
    if (error) {
      logError('client_requests read failed', error)
      return []
    }
    return (data ?? []).map((row) => ({
      id: String(row.id),
      title: String(row.title ?? ''),
      request_type: (['new_project', 'update_info', 'note'].includes(String(row.request_type))
        ? row.request_type
        : 'note') as RequestType,
      category: (row.category ? String(row.category) : null) as RequestCategory | null,
      scope: (row.scope ? String(row.scope) : null) as RequestScope | null,
      notes: row.notes ? String(row.notes) : null,
      image_urls: Array.isArray(row.image_urls) ? row.image_urls.filter((v: unknown): v is string => typeof v === 'string') : [],
      status: (['new', 'in_progress', 'published'].includes(String(row.status))
        ? row.status
        : 'new') as RequestStatus,
      created_at: String(row.created_at ?? new Date().toISOString()),
    }))
  } catch (error) {
    logError('client_requests read threw', error)
    return []
  }
}

export async function getSyncLogs(limit = 8): Promise<SyncLog[]> {
  if (isDemoMode()) return [...getDemoStore().syncLogs].sort((a, b) => b.synced_at.localeCompare(a.synced_at)).slice(0, limit)
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('sync_logs')
      .select('*')
      .order('synced_at', { ascending: false })
      .limit(limit)
    if (error) {
      logError('sync_logs read failed', error)
      return []
    }
    return (data ?? []).map((row) => ({
      id: String(row.id),
      status: (['success', 'skipped', 'error'].includes(String(row.status)) ? row.status : 'error') as SyncStatus,
      message: String(row.message ?? ''),
      synced_at: String(row.synced_at ?? new Date().toISOString()),
    }))
  } catch (error) {
    logError('sync_logs read threw', error)
    return []
  }
}

export async function getLatestSync(): Promise<SyncLog | null> {
  if (isDemoMode()) {
    return [...getDemoStore().syncLogs]
      .filter((log) => log.status === 'success')
      .sort((a, b) => b.synced_at.localeCompare(a.synced_at))[0] ?? null
  }
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('sync_logs')
      .select('*')
      .eq('status', 'success')
      .order('synced_at', { ascending: false })
      .limit(1)
      .maybeSingle()
    if (error || !data) return null
    return {
      id: String(data.id),
      status: 'success',
      message: String(data.message ?? ''),
      synced_at: String(data.synced_at ?? new Date().toISOString()),
    }
  } catch (error) {
    logError('latest sync read threw', error)
    return null
  }
}

/**
 * Client-request photos are stored in the private `request-uploads` bucket;
 * this returns short-lived signed URLs keyed by object path.
 */
export async function getLeads(): Promise<LeadItem[]> {
  if (isDemoMode()) return getDemoStore().leads
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.from('leads').select('*').order('created_at', { ascending: false })
    if (error) {
      logError('leads read failed', error)
      return []
    }
    return (data ?? []).map((row) => ({
      id: String(row.id),
      client_name: String(row.client_name ?? ''),
      phone: String(row.phone ?? ''),
      service_type: String(row.service_type ?? ''),
      source: (['website', 'whatsapp', 'phone', 'manual'].includes(String(row.source)) ? row.source : 'manual') as LeadSource,
      status: (['new', 'contacted', 'negotiating', 'won', 'archived'].includes(String(row.status)) ? row.status : 'new') as LeadStatus,
      notes: row.notes ? String(row.notes) : null,
      created_at: String(row.created_at ?? new Date().toISOString()),
    }))
  } catch (error) {
    logError('leads read threw', error)
    return []
  }
}

export async function getSignedImageUrls(paths: string[]): Promise<Record<string, string>> {
  if (!paths.length || isDemoMode()) return {}
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.storage.from('request-uploads').createSignedUrls(paths, 60 * 60)
    if (error || !data) {
      if (error) logError('signed url failed', error)
      return {}
    }
    const map: Record<string, string> = {}
    for (const item of data) {
      if (item.path && item.signedUrl) map[item.path] = item.signedUrl
    }
    return map
  } catch (error) {
    logError('signed url threw', error)
    return {}
  }
}
