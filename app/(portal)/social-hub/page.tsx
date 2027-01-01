import type { Metadata } from 'next'
import { Share2 } from 'lucide-react'
import { Pill } from '@/components/portal/pill'
import { ProLock } from '@/components/portal/pro-lock'
import { PageHeader } from '@/components/portal/section'
import { SocialPostCard } from '@/components/portal/social-post-card'
import { getI18n } from '@/lib/i18n-server'
import { getSocialPosts } from '@/lib/repo'
import { requireSession } from '@/lib/session'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t('meta.socialHub') }
}

export default async function SocialHubPage() {
  const session = await requireSession()
  const { t } = await getI18n()

  if (session.workspace.plan !== 'pro') {
    return (
      <>
        <PageHeader title={t('social.title')} subtitle={t('social.subtitle')} />
        <ProLock t={t} />
      </>
    )
  }

  const posts = await getSocialPosts()
  const published = posts.filter((post) => post.is_published).length

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <Share2 className="size-3.5" aria-hidden="true" />
            <span>{t('nav.pro')}</span>
          </>
        }
        title={t('social.title')}
        subtitle={t('social.subtitle')}
      >
        {posts.length > 0 ? (
          <Pill tone="outline" className="h-8 px-3 text-xs">
            {t('social.stats', { published, total: posts.length })}
          </Pill>
        ) : null}
      </PageHeader>

      <p className="-mt-2 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">{t('social.desc')}</p>

      {posts.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-5 py-10 text-center text-sm text-muted-foreground">
          {t('social.empty')}
        </p>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {posts.map((post) => (
            <SocialPostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </>
  )
}
