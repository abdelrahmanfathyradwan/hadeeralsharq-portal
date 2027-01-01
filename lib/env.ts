export const SITE_URL = 'https://www.hadeer-alsharq.com'

export function hasSupabaseEnv() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  )
}

/**
 * Demo mode is explicit (`NEXT_PUBLIC_DEMO_MODE=true`) or automatic when the
 * Supabase project is not configured, so the portal always runs out of the box.
 */
export function isDemoMode() {
  return process.env.NEXT_PUBLIC_DEMO_MODE === 'true' || !hasSupabaseEnv()
}

/**
 * The one-click demo sign-in panel is always shown in demo mode and in
 * non-production runs. Production demos opt in with NEXT_PUBLIC_DEMO_LOGIN=true.
 */
export function demoLoginEnabled() {
  if (process.env.NEXT_PUBLIC_DEMO_LOGIN === 'false') return false
  if (isDemoMode()) return true
  if (process.env.NEXT_PUBLIC_DEMO_LOGIN === 'true') return true
  return process.env.NODE_ENV !== 'production'
}

export const DEMO_ACCOUNTS = {
  client: {
    email: process.env.DEMO_CLIENT_EMAIL ?? 'client@hadeer-alsharq.com',
    password: process.env.DEMO_CLIENT_PASSWORD ?? 'HadeerDemo!2026',
    fullName: 'إدارة هدير الشرق',
  },
  admin: {
    email: process.env.DEMO_ADMIN_EMAIL ?? 'admin@hadeer-alsharq.com',
    password: process.env.DEMO_ADMIN_PASSWORD ?? 'HadeerDemo!2026',
    fullName: 'عبدالرحمن فتحي',
  },
} as const

export function googleConfigured() {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET &&
      process.env.GOOGLE_REFRESH_TOKEN &&
      process.env.GSC_SITE_URL &&
      process.env.GA4_PROPERTY_ID,
  )
}
