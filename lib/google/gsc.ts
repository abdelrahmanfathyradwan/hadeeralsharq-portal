import { google } from 'googleapis'
import type { GoogleAuthClient } from './auth'

type QueryOptions = {
  startDate: string
  endDate: string
  dimensions: string[]
  rowLimit?: number
}

async function querySearchAnalytics(auth: GoogleAuthClient, siteUrl: string, options: QueryOptions) {
  const webmasters = google.webmasters({ version: 'v3', auth })
  const response = await webmasters.searchanalytics.query({
    siteUrl,
    requestBody: {
      startDate: options.startDate,
      endDate: options.endDate,
      dimensions: options.dimensions,
      rowLimit: options.rowLimit ?? 1000,
      dataState: 'final',
    },
  })
  return response.data.rows ?? []
}

export type GscDailyRow = {
  date: string
  clicks: number
  impressions: number
  ctr: number
  position: number
}

export type GscPageRow = {
  page: string
  clicks: number
  impressions: number
  ctr: number
  position: number
}

export type GscQueryRow = {
  query: string
  page: string
  clicks: number
  impressions: number
  ctr: number
  position: number
}

/** Daily totals: impressions, clicks, ctr and average position per date. */
export async function fetchGscDaily(
  auth: GoogleAuthClient,
  siteUrl: string,
  startDate: string,
  endDate: string,
): Promise<GscDailyRow[]> {
  const rows = await querySearchAnalytics(auth, siteUrl, { startDate, endDate, dimensions: ['date'] })
  return rows
    .map((row) => ({
      date: row.keys?.[0] ?? '',
      clicks: row.clicks ?? 0,
      impressions: row.impressions ?? 0,
      ctr: row.ctr ?? 0,
      position: row.position ?? 0,
    }))
    .filter((row) => row.date)
}

export async function fetchGscTopPages(
  auth: GoogleAuthClient,
  siteUrl: string,
  startDate: string,
  endDate: string,
): Promise<GscPageRow[]> {
  const rows = await querySearchAnalytics(auth, siteUrl, { startDate, endDate, dimensions: ['page'], rowLimit: 100 })
  return rows
    .map((row) => ({
      page: row.keys?.[0] ?? '',
      clicks: row.clicks ?? 0,
      impressions: row.impressions ?? 0,
      ctr: row.ctr ?? 0,
      position: row.position ?? 0,
    }))
    .filter((row) => row.page)
}

/**
 * Quick-win queries: Search Analytics has no numeric filter operator for
 * position (it is a metric, not a dimension), so we pull the top queries and
 * keep those ranking in the 10.5–20.5 band, sorted by impressions.
 */
export async function fetchGscQuickWins(
  auth: GoogleAuthClient,
  siteUrl: string,
  startDate: string,
  endDate: string,
): Promise<GscQueryRow[]> {
  const rows = await querySearchAnalytics(auth, siteUrl, {
    startDate,
    endDate,
    dimensions: ['query', 'page'],
    rowLimit: 5000,
  })
  return rows
    .map((row) => ({
      query: row.keys?.[0] ?? '',
      page: row.keys?.[1] ?? '',
      clicks: row.clicks ?? 0,
      impressions: row.impressions ?? 0,
      ctr: row.ctr ?? 0,
      position: row.position ?? 0,
    }))
    .filter((row) => row.query && row.position >= 10.5 && row.position <= 20.5)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 25)
}
