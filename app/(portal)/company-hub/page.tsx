import type { Metadata } from 'next'
import { Briefcase } from 'lucide-react'
import { CompanyHubCards } from '@/components/portal/company-hub-cards'
import { PageHeader } from '@/components/portal/section'
import { getI18n } from '@/lib/i18n-server'
import { requireSession } from '@/lib/session'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t('meta.companyHub') }
}

export default async function CompanyHubPage() {
  await requireSession()
  const { lang } = await getI18n()
  const isAr = lang === 'ar'

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <Briefcase className="size-3.5" aria-hidden="true" />
            <span>{isAr ? 'مركز العمل اليومي' : 'Daily Workspace'}</span>
          </>
        }
        title={isAr ? 'روابط وأصول شركة هدير الشرق' : 'Hadeer Alsharq Links & Assets Hub'}
        subtitle={
          isAr
            ? 'جميع روابط البريد وخرائط جوجل وحسابات التواصل والملف التعريفي في مكان واحد.'
            : 'All company email, Google Maps, social accounts, and PDF profile in one place.'
        }
      />

      <CompanyHubCards />
    </>
  )
}
