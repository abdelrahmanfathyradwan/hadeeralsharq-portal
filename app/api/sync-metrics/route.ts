import { revalidatePath } from 'next/cache'
import { NextResponse } from 'next/server'
import { demoId, getDemoStore } from '@/lib/demo-store'
import { isDemoMode } from '@/lib/env'
import { getSession } from '@/lib/session'
import { runMetricsSync } from '@/lib/sync-metrics'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST() {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (session.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  if (isDemoMode()) {
    const store = getDemoStore()
    const message = 'وضع العرض التجريبي: تمت محاكاة مزامنة بيانات Search Console و Google Analytics بنجاح.'
    store.syncLogs.unshift({
      id: demoId('sync'),
      status: 'success',
      message,
      synced_at: new Date().toISOString(),
    })
    revalidatePath('/admin')
    revalidatePath('/')
    return NextResponse.json({ status: 'success', message })
  }

  const result = await runMetricsSync()
  revalidatePath('/admin')
  revalidatePath('/')
  return NextResponse.json(result, { status: result.status === 'error' ? 500 : 200 })
}
