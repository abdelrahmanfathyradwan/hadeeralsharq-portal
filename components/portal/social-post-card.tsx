'use client'

import { Briefcase, Camera, Check, Copy, ExternalLink, MapPin, Music2, Send, X, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState, useTransition } from 'react'
import { useI18n } from '@/components/i18n-provider'
import { Pill } from '@/components/portal/pill'
import { Button } from '@/components/ui/button'
import { toggleSocialPublishedAction } from '@/lib/actions/portal'
import { cn } from '@/lib/utils'
import type { SocialPlatform, SocialPost } from '@/lib/types'

const PLATFORM_ICONS: Record<SocialPlatform, LucideIcon> = {
  instagram: Camera,
  tiktok: Music2,
  google_maps: MapPin,
  linkedin: Briefcase,
  x: Send,
}

function CopyButton({ text }: { text: string }) {
  const { t } = useI18n()
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text)
      setState('copied')
    } catch {
      setState('failed')
    }
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), 2200)
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleCopy}
      aria-live="polite"
      className={cn(
        'h-9 rounded-xl border-border bg-card px-3.5 text-xs font-semibold text-foreground hover:bg-muted',
        state === 'copied' && 'border-success/30 bg-success-soft text-success hover:bg-success-soft',
      )}
    >
      {state === 'copied' ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
      {state === 'copied' ? t('social.copied') : state === 'failed' ? t('social.copyFailed') : t('social.copy')}
    </Button>
  )
}

export function SocialPostCard({ post }: { post: SocialPost }) {
  const { t, lang } = useI18n()
  const [pending, startTransition] = useTransition()
  const PlatformIcon = PLATFORM_ICONS[post.platform]
  const copy = lang === 'en' && post.copy_text_en ? post.copy_text_en : post.copy_text
  const published = post.is_published

  function handleToggle() {
    startTransition(async () => {
      await toggleSocialPublishedAction(post.id)
    })
  }

  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_28px_-24px_rgba(15,23,42,0.25)]">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-5 py-3.5">
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
          <span className="inline-flex size-7 items-center justify-center rounded-lg bg-muted text-foreground">
            <PlatformIcon className="size-3.5" aria-hidden="true" />
          </span>
          {t(`social.platform.${post.platform}`)}
        </span>
        <span className="flex items-center gap-2">
          <span className="text-[11px] text-muted-foreground">{post.month_label}</span>
          <Pill tone={published ? 'success' : 'neutral'}>{published ? t('social.published') : t('social.pending')}</Pill>
        </span>
      </header>

      <div className="flex min-w-0 flex-1 flex-col gap-4 px-5 py-4">
        <p className="whitespace-pre-line text-pretty text-[14px] leading-relaxed text-foreground/90">{copy}</p>

        <a
          href={post.article_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto inline-flex items-center gap-2 rounded-xl bg-muted/60 px-3 py-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <span className="shrink-0 text-[11px] text-muted-foreground/80">{t('social.article')}:</span>
          <span className="min-w-0 flex-1 truncate">{post.article_title || post.article_url}</span>
          <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
        </a>
      </div>

      <footer className="flex flex-wrap items-center gap-2 border-t border-border/70 px-5 py-3.5">
        <CopyButton text={copy} />
        <Button
          type="button"
          onClick={handleToggle}
          disabled={pending}
          variant={published ? 'outline' : 'default'}
          className={cn(
            'ms-auto h-9 rounded-xl px-3.5 text-xs font-semibold',
            published
              ? 'border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground'
              : 'bg-ink text-white hover:bg-ink-raised',
          )}
        >
          {published ? <X className="size-3.5" aria-hidden="true" /> : <Check className="size-3.5" aria-hidden="true" />}
          {published ? t('social.markUnpublished') : t('social.markPublished')}
        </Button>
      </footer>
    </article>
  )
}
