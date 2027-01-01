import { createDemoSeed } from './demo-data'
import type { DemoSeed } from './types'

type DemoStore = DemoSeed & { sequence: number }

const STORE_KEY = '__ardon_demo_store__'

/**
 * In-memory store used only in demo mode. Kept on globalThis so edits made in
 * the admin console or request form survive Next.js hot reloads.
 */
export function getDemoStore(): DemoStore {
  const holder = globalThis as typeof globalThis & { [STORE_KEY]?: DemoStore }
  if (!holder[STORE_KEY]) {
    holder[STORE_KEY] = { ...createDemoSeed(new Date()), sequence: 1 }
  }
  return holder[STORE_KEY]
}

export function demoId(prefix: string): string {
  const store = getDemoStore()
  store.sequence += 1
  return `${prefix}-${store.sequence}`
}
