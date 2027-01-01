import type { Metadata } from 'next'
import { FolderOpen, PlusCircle } from 'lucide-react'
import { Pill, type PillTone } from '@/components/portal/pill'
import { ProLock } from '@/components/portal/pro-lock'
import { RequestForm } from '@/components/portal/request-form'
import { PageHeader, SectionCard } from '@/components/portal/section'
import { formatDateTime, formatNumber } from '@/lib/format'
import { getI18n } from '@/lib/i18n-server'
import { getRequests, getSignedImageUrls } from '@/lib/repo'
import { requireSession } from '@/lib/session'
import { cn } from '@/lib/utils'
import type { RequestStatus } from '@/lib/types'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t('meta.requests') }
}

const STATUS_ORDER: RequestStatus[] = ['new', 'in_progress', 'published']

const STATUS_TONE: Record<RequestStatus, PillTone> = {
  new: 'ink',
  in_progress: 'warning',
  published: 'success',
}

export default async function RequestsPage() {
  const session = await requireSession()
  const { t, lang } = await getI18n()

  if (session.workspace.plan !== 'pro') {
    return (
      <>
        <PageHeader title={t('requests.title')} subtitle={t('requests.subtitle')} />
        <ProLock t={t} />
      </>
    )
  }

  const requests = await getRequests()
  const imagePaths = [...new Set(requests.flatMap((request) => request.image_urls))]
  const signedUrls = await getSignedImageUrls(imagePaths)

  return (
    <>
      <PageHeader title={t('requests.title')} subtitle={t('requests.subtitle')} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
        <SectionCard
          title={t('requests.form.title')}
          icon={<PlusCircle className="size-4" aria-hidden="true" />}
          className="lg:sticky lg:top-20"
        >
          <RequestForm demo={session.demo} />
        </SectionCard>

        <SectionCard
          title={t('requests.list.title')}
          description={requests.length > 0 ? t('requests.count', { n: formatNumber(requests.length) }) : undefined}
          icon={<FolderOpen className="size-4" aria-hidden="true" />}
        >
          {requests.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">{t('requests.list.empty')}</p>
          ) : (
            <ul className="flex flex-col divide-y divide-border/60">
              {requests.map((request) => {
                const currentIndex = STATUS_ORDER.indexOf(request.status)
                const images = request.image_urls
                  .map((path) => signedUrls[path])
                  .filter((url): url is string => Boolean(url))

                return (
                  <li key={request.id} className="flex flex-col gap-3 px-5 py-5 sm:px-6">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-pretty text-[15px] font-semibold leading-snug text-foreground">{request.title}</h3>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          {t('requests.sent')}: {formatDateTime(request.created_at, lang)}
                        </p>
                      </div>
                      <Pill tone={STATUS_TONE[request.status]} className="px-2.5 py-1.5">
                        {t(`requests.status.${request.status}`)}
                      </Pill>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <Pill tone="outline">{t(`requests.type.${request.request_type}`)}</Pill>
                      {request.category ? (
                        <Pill tone="navy">{t(`requests.category.${request.category}`)}</Pill>
                      ) : null}
                      {request.scope ? <Pill tone="neutral">{t(`requests.scope.${request.scope}`)}</Pill> : null}
                    </div>

                    {request.notes ? (
                      <p className="whitespace-pre-line text-pretty text-sm leading-relaxed text-foreground/80">
                        {request.notes}
                      </p>
                    ) : null}

                    {images.length > 0 ? (
                      <div>
                        <p className="mb-2 text-[11px] text-muted-foreground">{t('requests.images')}</p>
                        <div className="flex flex-wrap gap-2">
                          {images.map((url) => (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              key={url}
                              src={url}
                              alt={request.title}
                              className="size-20 rounded-xl border border-border object-cover"
                            />
                          ))}
                        </div>
                      </div>
                    ) : null}

                    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1.5 pt-1" aria-label={t('admin.requests.status')}>
                      {STATUS_ORDER.map((step, index) => {
                        const reached = index <= currentIndex
                        return (
                          <li key={step} className="flex items-center gap-1.5">
                            <span
                              className={cn(
                                'inline-flex size-5 items-center justify-center rounded-full text-[10px] font-semibold',
                                reached ? 'bg-brand text-white' : 'bg-muted text-muted-foreground',
                              )}
                              aria-hidden="true"
                            >
                              {index + 1}
                            </span>
                            <span className={cn('text-[11px] font-medium', reached ? 'text-foreground' : 'text-muted-foreground')}>
                              {t(`requests.status.${step}`)}
                            </span>
                            {index < STATUS_ORDER.length - 1 ? (
                              <span
                                className={cn('mx-1 hidden h-px w-6 sm:block', index < currentIndex ? 'bg-brand' : 'bg-border')}
                                aria-hidden="true"
                              />
                            ) : null}
                          </li>
                        )
                      })}
                    </ol>
                  </li>
                )
              })}
            </ul>
          )}
        </SectionCard>
      </div>
    </>
  )
}
