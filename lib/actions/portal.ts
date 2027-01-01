'use server'

import { revalidatePath } from 'next/cache'
import { demoId, getDemoStore } from '@/lib/demo-store'
import { isDemoMode } from '@/lib/env'
import { requireSession } from '@/lib/session'
import { createClient } from '@/lib/supabase/server'
import type { ActionState } from '@/lib/types'

export async function requestUpgradeAction(): Promise<ActionState> {
  const session = await requireSession()
  if (session.role === 'admin' || session.workspace.plan === 'pro') return { ok: true }

  const title = 'طلب ترقية إلى باقة Pro'
  const notes = 'أرسل العميل طلب ترقية إلى باقة برو من داخل اللوحة.'

  if (isDemoMode()) {
    getDemoStore().requests.unshift({
      id: demoId('request'),
      title,
      request_type: 'note',
      category: null,
      scope: null,
      notes,
      image_urls: [],
      status: 'new',
      created_at: new Date().toISOString(),
    })
    revalidatePath('/', 'layout')
    return { ok: true }
  }

  try {
    const supabase = await createClient()
    const { error } = await supabase.from('client_requests').insert({
      title,
      request_type: 'note',
      notes,
      status: 'new',
      created_by: session.userId,
    })
    if (error) {
      console.error('[ardon] upgrade request failed:', error.message)
      return { ok: false, error: 'pro.lock.failed' }
    }
  } catch (error) {
    console.error('[ardon] upgrade request threw:', error)
    return { ok: false, error: 'pro.lock.failed' }
  }

  revalidatePath('/requests')
  revalidatePath('/admin')
  return { ok: true }
}

export async function toggleSocialPublishedAction(postId: string) {
  const session = await requireSession()
  const canUseHub = session.workspace.plan === 'pro' || session.role === 'admin'
  if (!canUseHub || !postId) return

  if (isDemoMode()) {
    const post = getDemoStore().socialPosts.find((item) => item.id === postId)
    if (post) post.is_published = !post.is_published
    revalidatePath('/social-hub')
    revalidatePath('/admin')
    return
  }

  try {
    const supabase = await createClient()
    const { data: post, error: readError } = await supabase
      .from('social_posts')
      .select('id, is_published')
      .eq('id', postId)
      .maybeSingle()
    if (readError || !post) {
      if (readError) console.error('[ardon] social post read failed:', readError.message)
      return
    }
    const { error } = await supabase.from('social_posts').update({ is_published: !post.is_published }).eq('id', postId)
    if (error) console.error('[ardon] social post toggle failed:', error.message)
  } catch (error) {
    console.error('[ardon] social post toggle threw:', error)
  }

  revalidatePath('/social-hub')
  revalidatePath('/admin')
}
