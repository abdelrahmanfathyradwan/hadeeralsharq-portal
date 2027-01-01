import { addDays, parseISODate, toISODate } from './format'
import type { DailyMetric } from './types'

export type RangeDays = 30 | 90
export const RANGE_OPTIONS: RangeDays[] = [30, 90]

export type LeadEventKey = 'click_whatsapp' | 'click_phone' | 'cta_start_project' | 'generate_lead'

export const LEAD_EVENTS: { key: LeadEventKey; labelKey: string; eventName: string }[] = [
  { key: 'click_whatsapp', labelKey: 'leads.whatsapp', eventName: 'click_whatsapp' },
  { key: 'click_phone', labelKey: 'leads.phone', eventName: 'click_phone' },
  { key: 'cta_start_project', labelKey: 'leads.startProject', eventName: 'cta_start_project' },
  { key: 'generate_lead', labelKey: 'leads.form', eventName: 'generate_lead' },
]

export function leadsOf(row: DailyMetric): number {
  return row.click_whatsapp + row.click_phone + row.cta_start_project + row.generate_lead
}

export type LeadEventSummary = {
  key: LeadEventKey
  value: number
  delta: number | null
  share: number
}

export type ChartPoint = {
  date: string
  impressions: number
  clicks: number
  leads: number
}

export type KpiSummary = {
  range: RangeDays
  startISO: string
  endISO: string
  impressions: number
  impressionsDelta: number | null
  clicks: number
  clicksDelta: number | null
  ctr: number
  ctrDelta: number | null
  avgPosition: number
  positionDelta: number | null
  users: number
  usersDelta: number | null
  sessions: number
  sessionsDelta: number | null
  leads: number
  leadsDelta: number | null
  leadEvents: LeadEventSummary[]
  series: ChartPoint[]
}

type Totals = {
  impressions: number
  clicks: number
  users: number
  sessions: number
  leads: number
  avgPosition: number
  events: Record<LeadEventKey, number>
}

function pctChange(current: number, previous: number): number | null {
  if (!previous) return null
  return ((current - previous) / previous) * 100
}

function totals(rows: DailyMetric[]): Totals {
  const sum: Totals = {
    impressions: 0,
    clicks: 0,
    users: 0,
    sessions: 0,
    leads: 0,
    avgPosition: 0,
    events: { click_whatsapp: 0, click_phone: 0, cta_start_project: 0, generate_lead: 0 },
  }
  let weightedPosition = 0
  for (const row of rows) {
    sum.impressions += row.impressions
    sum.clicks += row.clicks
    sum.users += row.users
    sum.sessions += row.sessions
    sum.leads += leadsOf(row)
    sum.events.click_whatsapp += row.click_whatsapp
    sum.events.click_phone += row.click_phone
    sum.events.cta_start_project += row.cta_start_project
    sum.events.generate_lead += row.generate_lead
    weightedPosition += row.avg_position * row.impressions
  }
  sum.avgPosition = sum.impressions > 0 ? weightedPosition / sum.impressions : 0
  return sum
}

export function buildSummary(rows: DailyMetric[], range: RangeDays, todayISO: string): KpiSummary {
  const today = parseISODate(todayISO)
  const startISO = toISODate(addDays(today, -(range - 1)))
  const prevEndISO = toISODate(addDays(today, -range))
  const prevStartISO = toISODate(addDays(today, -(2 * range - 1)))

  const current = rows.filter((row) => row.date >= startISO && row.date <= todayISO)
  const previous = rows.filter((row) => row.date >= prevStartISO && row.date <= prevEndISO)

  const cur = totals(current)
  const prev = totals(previous)

  const ctr = cur.impressions > 0 ? cur.clicks / cur.impressions : 0
  const prevCtr = prev.impressions > 0 ? prev.clicks / prev.impressions : 0

  return {
    range,
    startISO,
    endISO: todayISO,
    impressions: cur.impressions,
    impressionsDelta: pctChange(cur.impressions, prev.impressions),
    clicks: cur.clicks,
    clicksDelta: pctChange(cur.clicks, prev.clicks),
    ctr,
    ctrDelta: prevCtr > 0 ? (ctr / prevCtr - 1) * 100 : null,
    avgPosition: cur.avgPosition,
    positionDelta: prev.avgPosition > 0 ? cur.avgPosition - prev.avgPosition : null,
    users: cur.users,
    usersDelta: pctChange(cur.users, prev.users),
    sessions: cur.sessions,
    sessionsDelta: pctChange(cur.sessions, prev.sessions),
    leads: cur.leads,
    leadsDelta: pctChange(cur.leads, prev.leads),
    leadEvents: LEAD_EVENTS.map(({ key }) => ({
      key,
      value: cur.events[key],
      delta: pctChange(cur.events[key], prev.events[key]),
      share: cur.leads > 0 ? cur.events[key] / cur.leads : 0,
    })),
    series: current.map((row) => ({
      date: row.date,
      impressions: row.impressions,
      clicks: row.clicks,
      leads: leadsOf(row),
    })),
  }
}

export function parseRange(value: string | string[] | undefined): RangeDays {
  return value === '90' ? 90 : 30
}
