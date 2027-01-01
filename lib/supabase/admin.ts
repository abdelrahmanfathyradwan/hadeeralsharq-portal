import { createClient } from '@supabase/supabase-js'

/**
 * Service-role client. Only for server code that has already verified the
 * caller is an admin (or for the cron sync). Never import from a Client Component.
 */
export function createAdminClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
