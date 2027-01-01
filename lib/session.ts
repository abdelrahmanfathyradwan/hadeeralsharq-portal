import { cache } from 'react'
import { cookies } from 'next/headers'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { isDemoMode } from '@/lib/env'
import { getDemoStore } from '@/lib/demo-store'
import { getWorkspace } from '@/lib/repo'
import type { Plan, Role, Workspace } from '@/lib/types'

export const DEMO_COOKIE = 'ardon_demo_session'

/**
 * The portal runs inside the v0 preview iframe (and Vercel previews), so
 * cookies must be usable from a cross-site frame: SameSite=None + Secure.
 */
export const APP_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'none' as const,
  secure: true,
  path: '/',
  maxAge: 60 * 60 * 8,
}

function demoSecret() {
  return process.env.DEMO_SESSION_SECRET || 'ardon-demo-portal-session'
}

function signDemo(value: string) {
  return createHmac('sha256', demoSecret()).update(value).digest('base64url')
}

export function serializeDemoSession(role: Role, plan: Plan) {
  const value = `${role}.${plan}`
  return `${value}.${signDemo(value)}`
}

export function parseDemoSession(cookieValue: string | undefined): { role: Role; plan: Plan } | null {
  if (!cookieValue) return null
  const parts = cookieValue.split('.')
  if (parts.length !== 3) return null
  const [role, plan, signature] = parts
  if ((role !== 'client' && role !== 'admin') || (plan !== 'basic' && plan !== 'pro')) return null
  const expected = signDemo(`${role}.${plan}`)
  if (signature.length !== expected.length) return null
  if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null
  return { role, plan }
}

export type AppSession = {
  userId: string
  email: string
  fullName: string
  role: Role
  workspace: Workspace
  demo: boolean
}

export const getSession = cache(async (): Promise<AppSession | null> => {
  const cookieStore = await cookies()

  if (isDemoMode()) {
    const parsed = parseDemoSession(cookieStore.get(DEMO_COOKIE)?.value)
    if (!parsed) return null
    const store = getDemoStore()
    return {
      userId: `demo-${parsed.role}`,
      email: `${parsed.role}@demo.ardonportal.com`,
      fullName: parsed.role === 'admin' ? 'أحمد الغامدي' : 'أستاذ سهيل',
      role: parsed.role,
      workspace: { ...store.workspace, plan: parsed.plan },
      demo: true,
    }
  }

  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error || !user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, full_name')
    .eq('id', user.id)
    .maybeSingle()

  const workspace = await getWorkspace()
  if (!workspace) return null

  return {
    userId: user.id,
    email: user.email ?? '',
    fullName: (profile?.full_name as string | null) || user.email || '',
    role: profile?.role === 'admin' ? 'admin' : 'client',
    workspace,
    demo: false,
  }
})

export async function requireSession(): Promise<AppSession> {
  const session = await getSession()
  if (!session) redirect('/login')
  return session
}

export async function requireAdmin(): Promise<AppSession> {
  const session = await getSession()
  if (!session) redirect('/login')
  if (session.role !== 'admin') redirect('/')
  return session
}
