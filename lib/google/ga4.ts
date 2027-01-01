import { BetaAnalyticsDataClient } from '@google-analytics/data'
import { getGoogleAuth } from './auth'

export const GA4_EVENTS = [
  'click_whatsapp',
  'click_phone',
  'cta_start_project',
  'click_service_card',
  'generate_lead',
] as const

function createGaClient() {
  const authClient = getGoogleAuth()
  if (!authClient) throw new Error('Google OAuth credentials are not configured')
  return new BetaAnalyticsDataClient({ authClient })
}

function isoDate(value?: string | null) {
  const raw = value ?? ''
  if (raw.length !== 8) return raw
  return `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`
}

function toInt(value?: string | null) {
  const parsed = Number.parseInt(value ?? '0', 10)
  return Number.isFinite(parsed) ? parsed : 0
}

export type Ga4DailyRow = { date: string; users: number; sessions: number; views: number }

/** Daily active users, sessions and page views. */
export async function fetchGa4Daily(
  propertyId: string,
  startDate: string,
  endDate: string,
): Promise<Ga4DailyRow[]> {
  const [response] = await createGaClient().runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate, endDate }],
    dimensions: [{ name: 'date' }],
    metrics: [{ name: 'activeUsers' }, { name: 'sessions' }, { name: 'screenPageViews' }],
    limit: 400,
  })
  return (response.rows ?? [])
    .map((row) => ({
      date: isoDate(row.dimensionValues?.[0]?.value),
      users: toInt(row.metricValues?.[0]?.value),
      sessions: toInt(row.metricValues?.[1]?.value),
      views: toInt(row.metricValues?.[2]?.value),
    }))
    .filter((row) => row.date)
}

export type Ga4EventRow = { date: string; eventName: string; count: number }

/** Daily counts for the conversion events the dashboard reports on. */
export async function fetchGa4Events(
  propertyId: string,
  startDate: string,
  endDate: string,
): Promise<Ga4EventRow[]> {
  const [response] = await createGaClient().runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate, endDate }],
    dimensions: [{ name: 'date' }, { name: 'eventName' }],
    metrics: [{ name: 'eventCount' }],
    dimensionFilter: {
      filter: { fieldName: 'eventName', inListFilter: { values: [...GA4_EVENTS] } },
    },
    limit: 5000,
  })
  return (response.rows ?? []).map((row) => ({
    date: isoDate(row.dimensionValues?.[0]?.value),
    eventName: row.dimensionValues?.[1]?.value ?? '',
    count: toInt(row.metricValues?.[0]?.value),
  }))
}

export type Ga4PageRow = { path: string; title: string; views: number; sessions: number }

export async function fetchGa4TopPages(
  propertyId: string,
  startDate: string,
  endDate: string,
): Promise<Ga4PageRow[]> {
  const [response] = await createGaClient().runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate, endDate }],
    dimensions: [{ name: 'pagePath' }, { name: 'pageTitle' }],
    metrics: [{ name: 'screenPageViews' }, { name: 'sessions' }],
    orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
    limit: 25,
  })
  return (response.rows ?? [])
    .map((row) => ({
      path: row.dimensionValues?.[0]?.value ?? '',
      title: row.dimensionValues?.[1]?.value ?? '',
      views: toInt(row.metricValues?.[0]?.value),
      sessions: toInt(row.metricValues?.[1]?.value),
    }))
    .filter((row) => row.path)
}

/** Conversion-event counts grouped by page path. */
export async function fetchGa4PageLeads(
  propertyId: string,
  startDate: string,
  endDate: string,
): Promise<Record<string, number>> {
  const [response] = await createGa4ClientSafe().runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate, endDate }],
    dimensions: [{ name: 'pagePath' }, { name: 'eventName' }],
    metrics: [{ name: 'eventCount' }],
    dimensionFilter: {
      filter: { fieldName: 'eventName', inListFilter: { values: [...GA4_EVENTS] } },
    },
    limit: 5000,
  })
  const totals: Record<string, number> = {}
  for (const row of response.rows ?? []) {
    const path = row.dimensionValues?.[0]?.value ?? ''
    if (!path) continue
    totals[path] = (totals[path] ?? 0) + toInt(row.metricValues?.[0]?.value)
  }
  return totals
}

function createGa4ClientSafe() {
  return createGaClient()
}
