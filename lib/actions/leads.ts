'use server'

import { revalidatePath } from 'next/cache'
import { demoId, getDemoStore } from '@/lib/demo-store'
import { isDemoMode } from '@/lib/env'
import { requireSession } from '@/lib/session'
import { createClient } from '@/lib/supabase/server'
import type { ActionState, LeadSource, LeadStatus } from '@/lib/types'

const LEAD_SOURCES: LeadSource[] = ['website', 'whatsapp', 'phone', 'manual']
const LEAD_STATUSES: LeadStatus[] = ['new', 'contacted', 'negotiating', 'won', 'archived']

export async function createLeadAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireSession()

  const clientName = String(formData.get('client_name') ?? '').trim()
  const phone = String(formData.get('phone') ?? '').trim()
  const serviceType = String(formData.get('service_type') ?? '').trim()
  const notes = String(formData.get('notes') ?? '').trim()
  const rawSource = String(formData.get('source') ?? 'manual')
  const source = (LEAD_SOURCES.includes(rawSource as LeadSource) ? rawSource : 'manual') as LeadSource

  if (clientName.length < 2 || phone.length < 6 || serviceType.length < 2) {
    return { ok: false, error: 'leads.form.required' }
  }

  if (isDemoMode()) {
    getDemoStore().leads.unshift({
      id: demoId('lead'),
      client_name: clientName,
      phone,
      service_type: serviceType,
      source,
      status: 'new',
      notes: notes || null,
      created_at: new Date().toISOString(),
    })
    revalidatePath('/leads')
    return { ok: true }
  }

  try {
    const supabase = await createClient()
    const { error } = await supabase.from('leads').insert({
      client_name: clientName,
      phone,
      service_type: serviceType,
      source,
      status: 'new',
      notes: notes || null,
    })
    if (error) {
      console.error('[ardon] createLeadAction failed:', error.message)
      return { ok: false, error: 'leads.form.failed', detail: error.message }
    }
    revalidatePath('/leads')
    return { ok: true }
  } catch (error) {
    console.error('[ardon] createLeadAction threw:', error)
    return { ok: false, error: 'leads.form.failed' }
  }
}

export async function updateLeadStatusAction(id: string, status: LeadStatus): Promise<void> {
  await requireSession()
  if (!LEAD_STATUSES.includes(status)) return

  if (isDemoMode()) {
    const item = getDemoStore().leads.find((lead) => lead.id === id)
    if (item) item.status = status
    revalidatePath('/leads')
    return
  }

  try {
    const supabase = await createClient()
    await supabase.from('leads').update({ status }).eq('id', id)
    revalidatePath('/leads')
  } catch (error) {
    console.error('[ardon] updateLeadStatusAction threw:', error)
  }
}
