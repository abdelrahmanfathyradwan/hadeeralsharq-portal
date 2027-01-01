'use server'

import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { DEMO_ACCOUNTS, demoLoginEnabled, isDemoMode } from '@/lib/env'
import { LANG_COOKIE, type Lang } from '@/lib/i18n'
import { checkRateLimit, resetRateLimit } from '@/lib/rate-limit'
import { APP_COOKIE_OPTIONS, DEMO_COOKIE, serializeDemoSession } from '@/lib/session'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import type { LoginState } from '@/lib/types'

function safeNext(value: string) {
  return value.startsWith('/') && !value.startsWith('//') ? value : '/'
}

export async function signInAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')
  const next = safeNext(String(formData.get('next') ?? '/'))

  if (!email || !password) return { error: 'auth.errors.required' }
  if (email.length > 240 || password.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'auth.errors.invalid' }
  }
  if (isDemoMode()) return { error: 'auth.errors.demoOnly' }

  const limit = checkRateLimit(`login:${email}`, 8, 10 * 60 * 1000)
  if (!limit.ok) return { error: 'auth.errors.rate' }

  let failed: 'rate' | 'unconfirmed' | 'invalid' | 'unexpected' | null = null
  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      console.warn('[ardon] sign-in rejected:', error.code ?? error.status ?? error.message)
      if (error.status === 429) failed = 'rate'
      else if (error.code === 'email_not_confirmed') failed = 'unconfirmed'
      else if (error.code === 'invalid_credentials' || error.code === 'validation_failed') failed = 'invalid'
      else failed = 'unexpected'
    }
  } catch (error) {
    console.error('[ardon] sign-in threw:', error)
    failed = 'unexpected'
  }

  if (failed) return { error: `auth.errors.${failed}` }

  resetRateLimit(`login:${email}`)
  redirect(next)
}

export async function quickLoginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!demoLoginEnabled()) return { error: 'auth.errors.demoDisabled' }

  const role = formData.get('role') === 'admin' ? 'admin' : 'client'
  const plan = formData.get('plan') === 'basic' ? 'basic' : 'pro'

  if (isDemoMode()) {
    const cookieStore = await cookies()
    cookieStore.set(DEMO_COOKIE, serializeDemoSession(role, plan), APP_COOKIE_OPTIONS)
    redirect('/')
  }

  const account = DEMO_ACCOUNTS[role]
  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.signInWithPassword({ email: account.email, password: account.password })
    if (error) {
      console.warn('[ardon] demo quick sign-in failed:', error.code ?? error.message)
      return { error: 'auth.errors.demoUnavailable' }
    }
  } catch (error) {
    console.error('[ardon] demo quick sign-in threw:', error)
    return { error: 'auth.errors.unexpected' }
  }

  // The plan toggle on the login page previews the opposite tier. Only this
  // demo action writes the plan here; real plan changes happen in the admin console.
  try {
    const admin = createAdminClient()
    const { data: workspace } = await admin
      .from('workspaces')
      .select('id')
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle()
    if (workspace) {
      await admin.from('workspaces').update({ plan }).eq('id', workspace.id)
    }
  } catch (error) {
    console.warn('[ardon] demo plan preview failed:', error)
  }

  revalidatePath('/', 'layout')
  redirect('/')
}

export async function signOutAction() {
  const cookieStore = await cookies()
  cookieStore.set(DEMO_COOKIE, '', { ...APP_COOKIE_OPTIONS, maxAge: 0 })

  if (!isDemoMode()) {
    try {
      const supabase = await createClient()
      await supabase.auth.signOut()
    } catch (error) {
      console.error('[ardon] sign-out threw:', error)
    }
  }

  redirect('/login')
}

export async function setLanguageAction(lang: Lang) {
  const cookieStore = await cookies()
  cookieStore.set(LANG_COOKIE, lang === 'en' ? 'en' : 'ar', {
    ...APP_COOKIE_OPTIONS,
    httpOnly: false,
    maxAge: 60 * 60 * 24 * 365,
  })
  revalidatePath('/', 'layout')
}
