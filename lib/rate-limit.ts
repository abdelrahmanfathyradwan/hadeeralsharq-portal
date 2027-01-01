type Bucket = { count: number; resetAt: number }

const HOLDER_KEY = '__ardon_rate_limits__'

function buckets(): Map<string, Bucket> {
  const holder = globalThis as typeof globalThis & { [HOLDER_KEY]?: Map<string, Bucket> }
  if (!holder[HOLDER_KEY]) holder[HOLDER_KEY] = new Map()
  return holder[HOLDER_KEY]
}

/** Simple in-process sliding counter for server actions (best effort per instance). */
export function checkRateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfterSec?: number } {
  const now = Date.now()
  const store = buckets()
  const current = store.get(key)
  if (!current || current.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs })
    if (store.size > 5000) {
      for (const [bucketKey, bucket] of store) {
        if (bucket.resetAt <= now) store.delete(bucketKey)
      }
    }
    return { ok: true }
  }
  if (current.count >= limit) {
    return { ok: false, retryAfterSec: Math.ceil((current.resetAt - now) / 1000) }
  }
  current.count += 1
  return { ok: true }
}

export function resetRateLimit(key: string) {
  buckets().delete(key)
}
