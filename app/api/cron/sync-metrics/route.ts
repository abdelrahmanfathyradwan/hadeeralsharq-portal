import { timingSafeEqual } from 'node:crypto'
import { NextResponse } from 'next/server'
import { runMetricsSync } from '@/lib/sync-metrics'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
export const maxDuration = 60

function isAuthorized(header: string | null, secret: string) {
  if (!header) return false
  const expected = `Bearer ${secret}`
  const givenBuffer = Buffer.from(header)
  const expectedBuffer = Buffer.from(expected)
  if (givenBuffer.length !== expectedBuffer.length) return false
  return timingSafeEqual(givenBuffer, expectedBuffer)
}

async function handle(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret) {
    return NextResponse.json({ error: 'CRON_SECRET is not configured' }, { status: 503 })
  }
  if (!isAuthorized(request.headers.get('authorization'), secret)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const result = await runMetricsSync()
  return NextResponse.json(result, { status: result.status === 'error' ? 500 : 200 })
}

export async function GET(request: Request) {
  return handle(request)
}

export async function POST(request: Request) {
  return handle(request)
}
