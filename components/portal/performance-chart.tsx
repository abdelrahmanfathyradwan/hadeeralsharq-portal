'use client'

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCompact, formatDate, formatDateShort, formatNumber } from '@/lib/format'
import type { Lang } from '@/lib/i18n'
import type { ChartPoint } from '@/lib/metrics'

type Labels = { impressions: string; clicks: string; leads: string }

type TooltipItem = { dataKey?: string | number; value?: number | string }

const SERIES_COLORS: Record<string, string> = {
  impressions: '#1e3a8a',
  clicks: '#b91c1c',
  leads: '#047857',
}

function ChartTooltip({
  active,
  payload,
  label,
  lang,
  labels,
}: {
  active?: boolean
  payload?: TooltipItem[]
  label?: string | number
  lang: Lang
  labels: Labels
}) {
  if (!active || !payload?.length) return null
  const date = typeof label === 'string' ? label : ''
  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="rounded-xl border border-border bg-card px-3 py-2 text-xs shadow-lg">
      <p className="mb-1.5 font-medium text-foreground">{formatDate(date, lang)}</p>
      <div className="flex flex-col gap-1">
        {payload.map((item) => {
          const key = String(item.dataKey ?? '')
          return (
            <div key={key} className="flex items-center justify-between gap-6">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <span className="size-2 rounded-full" style={{ backgroundColor: SERIES_COLORS[key] ?? '#64748b' }} />
                {labels[key as keyof Labels] ?? key}
              </span>
              <span className="font-display font-semibold tabular-nums text-foreground">
                {formatNumber(Number(item.value ?? 0))}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function PerformanceChart({ data, lang, labels }: { data: ChartPoint[]; lang: Lang; labels: Labels }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 px-5 pt-4 text-xs text-muted-foreground sm:px-6">
        {(
          [
            ['impressions', labels.impressions],
            ['clicks', labels.clicks],
            ['leads', labels.leads],
          ] as const
        ).map(([key, text]) => (
          <span key={key} className="inline-flex items-center gap-1.5">
            <span
              className={key === 'impressions' ? 'h-2 w-4 rounded-sm' : 'h-0.5 w-4 rounded-full'}
              style={{ backgroundColor: SERIES_COLORS[key] }}
              aria-hidden="true"
            />
            {text}
          </span>
        ))}
      </div>

      <div dir="ltr" className="h-[290px] w-full px-1 sm:h-[330px] sm:px-2">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="ardon-impressions-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1e3a8a" stopOpacity={0.16} />
                <stop offset="100%" stopColor="#1e3a8a" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis
              dataKey="date"
              tickFormatter={(value) => formatDateShort(String(value), lang)}
              tick={{ fontSize: 11, fill: '#64748b' }}
              tickLine={false}
              axisLine={false}
              minTickGap={32}
              tickMargin={8}
            />
            <YAxis
              yAxisId="impressions"
              tickFormatter={(value) => formatCompact(Number(value))}
              tick={{ fontSize: 11, fill: '#64748b' }}
              tickLine={false}
              axisLine={false}
              width={46}
            />
            <YAxis
              yAxisId="actions"
              orientation="right"
              tickFormatter={(value) => formatCompact(Number(value))}
              tick={{ fontSize: 11, fill: '#64748b' }}
              tickLine={false}
              axisLine={false}
              width={42}
            />
            <Tooltip
              content={(props) => (
                <ChartTooltip
                  active={props.active}
                  payload={props.payload as unknown as TooltipItem[] | undefined}
                  label={props.label}
                  lang={lang}
                  labels={labels}
                />
              )}
              cursor={{ stroke: '#cbd5e1', strokeWidth: 1 }}
            />
            <Area
              yAxisId="impressions"
              type="monotone"
              dataKey="impressions"
              name={labels.impressions}
              stroke="#1e3a8a"
              strokeWidth={2}
              fill="url(#ardon-impressions-fill)"
              activeDot={{ r: 3 }}
            />
            <Line
              yAxisId="actions"
              type="monotone"
              dataKey="clicks"
              name={labels.clicks}
              stroke="#b91c1c"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 3 }}
            />
            <Line
              yAxisId="actions"
              type="monotone"
              dataKey="leads"
              name={labels.leads}
              stroke="#047857"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 3 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
