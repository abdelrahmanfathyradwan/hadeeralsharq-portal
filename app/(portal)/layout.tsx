import { redirect } from 'next/navigation'
import { AppShell } from '@/components/portal/app-shell'
import { getLatestSync } from '@/lib/repo'
import { getSession } from '@/lib/session'

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  if (!session) redirect('/login')

  const latestSync = await getLatestSync()

  return (
    <AppShell
      session={{
        fullName: session.fullName,
        email: session.email,
        role: session.role,
        plan: session.workspace.plan,
        demo: session.demo,
        workspaceDomain: session.workspace.domain,
      }}
      lastSyncAt={latestSync?.synced_at ?? null}
    >
      {children}
    </AppShell>
  )
}
