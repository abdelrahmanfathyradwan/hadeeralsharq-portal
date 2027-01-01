import { SITE_URL, googleConfigured, isDemoMode } from '@/lib/env'
import { addDays, toISODate } from '@/lib/format'
import { getGoogleAuth } from '@/lib/google/auth'
import { fetchGa4Daily, fetchGa4Events, fetchGa4PageLeads, fetchGa4TopPages } from '@/lib/google/ga4'
import { fetchGscDaily, fetchGscQuickWins, fetchGscTopPages } from '@/lib/google/gsc'
import { createAdminClient } from '@/lib/supabase/admin'

export type SyncResult = {
  status: 'success' | 'skipped' | 'error'
  message: string
  days?: number
}

const SYNC_DAYS = 180

async function logSync(status: SyncResult['status'], message: string) {
  try {
    const admin = createAdminClient()
    await admin.from('sync_logs').insert({ status, message: message.slice(0, 600) })
  } catch (error) {
    console.error('[ardon] could not write sync log:', error)
  }
}

function pathOf(url: string): string {
  if (!url) return ''
  if (url.startsWith('/')) return url
  try {
    return new URL(url).pathname || '/'
  } catch {
    return url
  }
}

function absoluteUrl(siteUrl: string | undefined, path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  if (siteUrl && /^https?:\/\//.test(siteUrl)) {
    return `${siteUrl.replace(/\/$/, '')}${cleanPath === '/' ? '' : cleanPath}`
  }
  return `${SITE_URL}${cleanPath === '/' ? '' : cleanPath}`
}

/**
 * Pulls the last 180 days of Search Console + GA4 data and upserts it into
 * Supabase. Used by the daily cron and the admin "sync now" button.
 */
export async function runMetricsSync(): Promise<SyncResult> {
  if (isDemoMode()) {
    return {
      status: 'skipped',
      message: 'وضع العرض التجريبي: المزامنة محاكاة ولا تتصل بجوجل.',
    }
  }

  if (!googleConfigured()) {
    const message = 'لم تتم المزامنة: بيانات اعتماد Google (Search Console أو GA4) غير مهيأة بعد.'
    await logSync('skipped', message)
    return { status: 'skipped', message }
  }

  const auth = getGoogleAuth()
  const siteUrl = process.env.GSC_SITE_URL
  const propertyId = process.env.GA4_PROPERTY_ID
  if (!auth || !siteUrl || !propertyId) {
    const message = 'لم تتم المزامنة: بيانات اعتماد Google ناقصة.'
    await logSync('skipped', message)
    return { status: 'skipped', message }
  }

  try {
    const admin = createAdminClient()
    const end = addDays(new Date(), -2)
    const start = addDays(end, -(SYNC_DAYS - 1))
    const startDate = toISODate(start)
    const endDate = toISODate(end)

    const [gscDaily, gscPages, quickWins, gaDaily, gaEvents, gaPages, gaPageLeads] = await Promise.all([
      fetchGscDaily(auth, siteUrl, startDate, endDate),
      fetchGscTopPages(auth, siteUrl, startDate, endDate),
      fetchGscQuickWins(auth, siteUrl, startDate, endDate),
      fetchGa4Daily(propertyId, startDate, endDate),
      fetchGa4Events(propertyId, startDate, endDate),
      fetchGa4TopPages(propertyId, startDate, endDate),
      fetchGa4PageLeads(propertyId, startDate, endDate),
    ])

    const gaByDate = new Map(gaDaily.map((row) => [row.date, row]))
    const eventsByDate = new Map<string, Record<string, number>>()
    for (const row of gaEvents) {
      const bucket = eventsByDate.get(row.date) ?? {}
      bucket[row.eventName] = (bucket[row.eventName] ?? 0) + row.count
      eventsByDate.set(row.date, bucket)
    }

    const now = new Date().toISOString()
    const metricRows = gscDaily.map((row) => {
      const ga = gaByDate.get(row.date)
      const events = eventsByDate.get(row.date) ?? {}
      return {
        date: row.date,
        impressions: Math.round(row.impressions),
        clicks: Math.round(row.clicks),
        ctr: Math.round((row.ctr || 0) * 10000) / 10000,
        avg_position: Math.round((row.position || 0) * 100) / 100,
        users: ga?.users ?? 0,
        sessions: ga?.sessions ?? 0,
        click_whatsapp: events.click_whatsapp ?? 0,
        click_phone: events.click_phone ?? 0,
        cta_start_project: events.cta_start_project ?? 0,
        click_service_card: events.click_service_card ?? 0,
        generate_lead: events.generate_lead ?? 0,
        updated_at: now,
      }
    })

    if (metricRows.length) {
      const { error } = await admin.from('daily_metrics').upsert(metricRows, { onConflict: 'date' })
      if (error) throw new Error(`daily_metrics: ${error.message}`)
    }

    const gscByPath = new Map<string, { clicks: number }>()
    for (const row of gscPages) {
      const path = pathOf(row.page)
      const current = gscByPath.get(path)
      gscByPath.set(path, { clicks: (current?.clicks ?? 0) + row.clicks })
    }
    const gaByPath = new Map(gaPages.map((row) => [row.path, row]))

    const topPageRows = [...new Set([...gaByPath.keys(), ...gscByPath.keys()])]
      .map((path) => {
        const ga = gaByPath.get(path)
        const gsc = gscByPath.get(path)
        const title = ga?.title || path
        return {
          url: absoluteUrl(siteUrl, path),
          title_ar: title,
          title_en: title,
          sessions: Math.round(ga?.sessions ?? 0),
          clicks: Math.round(gsc?.clicks ?? 0),
          leads: Math.round(gaPageLeads[path] ?? 0),
          updated_at: now,
        }
      })
      .sort((a, b) => b.sessions + b.clicks - (a.sessions + a.clicks))
      .slice(0, 10)

    if (topPageRows.length) {
      const { error } = await admin.from('top_pages').upsert(topPageRows, { onConflict: 'url' })
      if (error) throw new Error(`top_pages: ${error.message}`)
    }

    if (quickWins.length) {
      const { error: deleteError } = await admin.from('quick_wins').delete().neq('status', 'page_one')
      if (deleteError) throw new Error(`quick_wins delete: ${deleteError.message}`)
      const { error: insertError } = await admin.from('quick_wins').insert(
        quickWins.map((row) => ({
          keyword: row.query.slice(0, 160),
          target_url: absoluteUrl(siteUrl, row.page),
          position: Math.round(row.position * 100) / 100,
          impressions: Math.round(row.impressions),
          status: 'in_progress',
        })),
      )
      if (insertError) throw new Error(`quick_wins insert: ${insertError.message}`)
    }

    const message = `تمت مزامنة ${metricRows.length} يومًا من المقاييس، و${topPageRows.length} صفحات رئيسية، و${quickWins.length} فرصة سريعة حتى ${endDate}.`
    await logSync('success', message)
    return { status: 'success', message, days: metricRows.length }
  } catch (error) {
    console.error('[ardon] metrics sync failed:', error)
    const message = `فشلت المزامنة: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`
    await logSync('error', message)
    return { status: 'error', message }
  }
}
