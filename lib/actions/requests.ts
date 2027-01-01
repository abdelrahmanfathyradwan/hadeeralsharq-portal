'use server'

import { revalidatePath } from 'next/cache'
import { demoId, getDemoStore } from '@/lib/demo-store'
import { isDemoMode } from '@/lib/env'
import { requireSession } from '@/lib/session'
import { createClient } from '@/lib/supabase/server'
import type {
  ActionState,
  RequestCategory,
  RequestScope,
  RequestType,
} from '@/lib/types'

const REQUEST_TYPES: RequestType[] = ['new_project', 'update_info', 'note']
const CATEGORIES: RequestCategory[] = ['villas', 'commercial', 'industrial', 'interior']
const SCOPES: RequestScope[] = ['design', 'design_supervision', 'design_build']
const IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
}
const MAX_IMAGES = 4
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

export async function submitRequestAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await requireSession()

  const rawType = String(formData.get('request_type') ?? '')
  const requestType = (REQUEST_TYPES.includes(rawType as RequestType) ? rawType : 'new_project') as RequestType
  const title = String(formData.get('title') ?? '').trim()
  const notes = String(formData.get('notes') ?? '').trim()
  const rawCategory = String(formData.get('category') ?? '')
  const rawScope = String(formData.get('scope') ?? '')

  if (title.length < 3) return { ok: false, error: 'requests.form.required' }
  if (title.length > 140 || notes.length > 4000) return { ok: false, error: 'requests.form.tooLong' }

  const isNote = requestType === 'note'
  const category = !isNote && CATEGORIES.includes(rawCategory as RequestCategory) ? (rawCategory as RequestCategory) : null
  const scope = !isNote && SCOPES.includes(rawScope as RequestScope) ? (rawScope as RequestScope) : null

  const files = formData
    .getAll('images')
    .filter((item): item is File => typeof item === 'object' && item !== null && 'size' in item && item.size > 0)

  if (files.length > MAX_IMAGES) return { ok: false, error: 'requests.form.imageCount' }
  for (const file of files) {
    if (!IMAGE_TYPES[file.type] || file.size > MAX_IMAGE_BYTES) {
      return { ok: false, error: 'requests.form.imageInvalid' }
    }
  }

  if (isDemoMode()) {
    getDemoStore().requests.unshift({
      id: demoId('request'),
      title,
      request_type: requestType,
      category,
      scope,
      notes: notes || null,
      image_urls: [],
      status: 'new',
      created_at: new Date().toISOString(),
    })
    revalidatePath('/requests')
    revalidatePath('/admin')
    return { ok: true }
  }

  try {
    const supabase = await createClient()
    const paths: string[] = []

    for (const file of files) {
      const ext = IMAGE_TYPES[file.type]
      const objectPath = `${session.userId}/${crypto.randomUUID()}.${ext}`
      const { error: uploadError } = await supabase.storage.from('request-uploads').upload(objectPath, file, {
        contentType: file.type,
        upsert: false,
      })
      if (uploadError) {
        console.error('[ardon] request image upload failed:', uploadError.message)
        return { ok: false, error: 'requests.form.failed' }
      }
      paths.push(objectPath)
    }

    const { error } = await supabase.from('client_requests').insert({
      title,
      request_type: requestType,
      category,
      scope,
      notes: notes || null,
      image_urls: paths,
      status: 'new',
      created_by: session.userId,
    })
    if (error) {
      console.error('[ardon] request insert failed:', error.message)
      return { ok: false, error: 'requests.form.failed' }
    }
  } catch (error) {
    console.error('[ardon] request submit threw:', error)
    return { ok: false, error: 'requests.form.failed' }
  }

  revalidatePath('/requests')
  revalidatePath('/admin')
  return { ok: true }
}
