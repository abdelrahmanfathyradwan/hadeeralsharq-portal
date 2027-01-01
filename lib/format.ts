import type { Lang } from './i18n'

const AR_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
]

const EN_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const EN_MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const numberFormatter = new Intl.NumberFormat('en-US')

export function formatNumber(value: number): string {
  return numberFormatter.format(Math.round(value))
}

export function formatCompact(value: number): string {
  const abs = Math.abs(value)
  if (abs >= 1_000_000) return `${trim(value / 1_000_000)}M`
  if (abs >= 1_000) return `${trim(value / 1_000)}K`
  return formatNumber(value)
}

function trim(value: number) {
  const rounded = value >= 10 ? Math.round(value) : Math.round(value * 10) / 10
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
}

export function formatDelta(value: number | null): string | null {
  if (value === null || !Number.isFinite(value)) return null
  const sign = value > 0 ? '+' : value < 0 ? '−' : ''
  return `${sign}${Math.abs(Math.round(value))}%`
}

export function formatCtr(value: number): string {
  return `${(value * 100).toFixed(1)}%`
}

export function formatPosition(value: number): string {
  return value.toFixed(1)
}

export function toISODate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1)
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  next.setDate(next.getDate() + days)
  return next
}

export function startOfQuarter(date: Date): Date {
  return new Date(date.getFullYear(), Math.floor(date.getMonth() / 3) * 3, 1)
}

export function formatMonthYear(date: Date, lang: Lang): string {
  const months = lang === 'ar' ? AR_MONTHS : EN_MONTHS
  return `${months[date.getMonth()]} ${date.getFullYear()}`
}

export function formatDate(input: string | Date, lang: Lang): string {
  const date = typeof input === 'string' ? parseISODate(input) : input
  const months = lang === 'ar' ? AR_MONTHS : EN_MONTHS
  if (lang === 'ar') return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`
  return `${EN_MONTHS_SHORT[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`
}

export function formatDateShort(input: string | Date, lang: Lang): string {
  const date = typeof input === 'string' ? parseISODate(input) : input
  if (lang === 'ar') return `${date.getDate()} ${AR_MONTHS[date.getMonth()]}`
  return `${EN_MONTHS_SHORT[date.getMonth()]} ${date.getDate()}`
}

export function formatDateTime(input: string | Date, lang: Lang): string {
  const date = typeof input === 'string' ? new Date(input) : input
  const hours = date.getHours()
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const hour12 = hours % 12 === 0 ? 12 : hours % 12
  const suffix = lang === 'ar' ? (hours < 12 ? 'ص' : 'م') : hours < 12 ? 'AM' : 'PM'
  const day = formatDate(date, lang)
  return `${day}، ${hour12}:${minutes} ${suffix}`
}

export function quarterLabel(date: Date, lang: Lang): string {
  const q = Math.floor(date.getMonth() / 3) + 1
  const arQuarters = ['الأول', 'الثاني', 'الثالث', 'الرابع']
  return lang === 'ar'
    ? `الربع ${arQuarters[q - 1]} ${date.getFullYear()}`
    : `Q${q} ${date.getFullYear()}`
}

export function domainPath(url: string): string {
  try {
    const parsed = new URL(url)
    return parsed.pathname === '/' ? '/' : parsed.pathname
  } catch {
    return url
  }
}
