import type { Metadata } from 'next'
import { UsersRound } from 'lucide-react'
import { LeadsBoard } from '@/components/portal/leads-board'
import { PageHeader } from '@/components/portal/section'
import { getI18n } from '@/lib/i18n-server'
import { getLeads } from '@/lib/repo'
import { requireSession } from '@/lib/session'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t('meta.leads') }
}

export default async function LeadsPage() {
  await requireSession()
  const [{ lang }, leads] = await Promise.all([getI18n(), getLeads()])
  const isAr = lang === 'ar'

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <UsersRound className="size-3.5" aria-hidden="true" />
            <span>{isAr ? 'متابعة المبيعات والاستفسارات' : 'Mini CRM'}</span>
          </>
        }
        title={isAr ? 'مركز إدارة العملاء المحتملين' : 'Leads Management Center'}
        subtitle={
          isAr
            ? 'سجّل وتابع استفسارات العملاء من الموقع والواتساب وحالات التعاقد في مكان واحد.'
            : 'Track website and WhatsApp client inquiries and deal statuses in one place.'
        }
      />

      <LeadsBoard leads={leads} />
    </>
  )
}
