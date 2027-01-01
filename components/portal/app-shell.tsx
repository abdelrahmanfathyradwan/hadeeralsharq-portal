'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { ExternalLink, Globe, LogOut, Menu, MessageCircle, X } from 'lucide-react'
import { useI18n } from '@/components/i18n-provider'
import { ArdonMark } from '@/components/portal/ardon-mark'
import { LanguageSwitcher } from '@/components/portal/language-switcher'
import { PlanBadge } from '@/components/portal/plan-badge'
import { PwaInstallButton } from '@/components/portal/pwa-install'
import { ADMIN_NAV_ITEM, NAV_SECTIONS, isNavActive, type NavItem } from '@/components/portal/nav'
import { signOutAction } from '@/lib/actions/auth'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Plan, Role } from '@/lib/types'

const SITE_HOME_URL = 'https://www.hadeer-alsharq.com/'
const WHATSAPP_URL = 'https://wa.me/966565633240'

type ShellSession = {
  fullName: string
  email: string
  role: Role
  plan: Plan
  demo: boolean
  workspaceDomain: string
}

export function AppShell({
  session,
  lastSyncAt,
  children,
}: {
  session: ShellSession
  lastSyncAt: string | null
  children: ReactNode
}) {
  const { t, lang } = useI18n()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  const isAdmin = session.role === 'admin'
  const initial = session.fullName.trim().charAt(0) || 'A'

  const activeItem =
    [...NAV_SECTIONS.flatMap((section) => section.items), ...(isAdmin ? [ADMIN_NAV_ITEM] : [])].find((item) =>
      isNavActive(pathname, item.href),
    ) ?? null

  const lastSyncLabel = lastSyncAt ? formatDateTime(lastSyncAt, lang) : t('overview.noSync')

  function renderNavItem(item: NavItem, onNavigate?: () => void) {
    const active = isNavActive(pathname, item.href)
    const Icon = item.icon
    return (
      <li key={item.href}>
        <Link
          href={item.href}
          onClick={onNavigate}
          aria-current={active ? 'page' : undefined}
          className={cn(
            'group flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors',
            active
              ? 'bg-brand font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]'
              : 'text-sidebar-foreground/85 hover:bg-white/[0.06] hover:text-white',
          )}
        >
          <Icon
            className={cn('size-4 shrink-0', active ? 'text-white' : 'text-sidebar-muted group-hover:text-white')}
            aria-hidden="true"
          />
          <span className="min-w-0 flex-1 truncate">{t(item.labelKey)}</span>
          {item.pro ? (
            <span className="rounded border border-white/15 bg-white/10 px-1.5 py-px text-[10px] font-semibold leading-4 tracking-wider text-white/85">
              {t('nav.pro')}
            </span>
          ) : null}
        </Link>
      </li>
    )
  }

  function sidebarContent(onNavigate?: () => void, onClose?: () => void) {
    return (
      <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
        <div className="flex items-center gap-3 px-5 pb-5 pt-6">
          <ArdonMark tone="light" className="size-10" />
          <div className="min-w-0">
            <p className="font-display text-base font-semibold tracking-[0.16em] text-white">HADEER</p>
            <p className="truncate text-[11px] text-sidebar-muted">{t('brand.portal')}</p>
          </div>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              aria-label={t('nav.closeMenu')}
              className="ms-auto inline-flex size-8 items-center justify-center rounded-lg text-sidebar-muted hover:bg-white/10 hover:text-white"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="mx-4 mb-4 rounded-xl border border-sidebar-border bg-white/[0.04] px-3.5 py-3">
          <p className="text-[11px] text-sidebar-muted">{t('nav.workspace')}</p>
          <p className="mt-1 truncate font-display text-sm font-medium text-white" dir="ltr">
            {session.workspaceDomain}
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-sidebar-muted">
            <span className="size-1.5 shrink-0 rounded-full bg-signal" aria-hidden="true" />
            <span className="truncate">
              {t('nav.lastSync')}: {lastSyncLabel}
            </span>
          </p>
          <a
            href={SITE_HOME_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.06] px-2.5 py-2 text-xs font-medium text-white transition-colors hover:bg-white/[0.12]"
          >
            <span className="flex min-w-0 items-center gap-2">
              <Globe className="size-3.5 shrink-0 text-brand" aria-hidden="true" />
              <span className="truncate">{lang === 'ar' ? 'فتح موقع هدير الشرق' : 'Open Hadeer Website'}</span>
            </span>
            <ExternalLink className="size-3 shrink-0 text-sidebar-muted" aria-hidden="true" />
          </a>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label={t('app.name')}>
          {NAV_SECTIONS.map((section) => (
            <div key={section.titleKey} className="mb-5">
              <p className="px-3 pb-2 text-[11px] font-medium text-sidebar-muted">{t(section.titleKey)}</p>
              <ul className="flex flex-col gap-0.5">{section.items.map((item) => renderNavItem(item, onNavigate))}</ul>
            </div>
          ))}

          {isAdmin ? (
            <div className="mb-2">
              <p className="px-3 pb-2 text-[11px] font-medium text-sidebar-muted">{t('nav.section.admin')}</p>
              <ul className="flex flex-col gap-0.5">{renderNavItem(ADMIN_NAV_ITEM, onNavigate)}</ul>
            </div>
          ) : null}
        </nav>

        <div className="border-t border-sidebar-border p-3">
          <div className="flex items-center gap-3 rounded-xl px-2 py-2">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-white">
              {initial}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{session.fullName}</p>
              <p className="truncate text-[11px] text-sidebar-muted">
                {t(session.role === 'admin' ? 'shell.admin' : 'shell.client')}
              </p>
            </div>
            <form action={signOutAction}>
              <button
                type="submit"
                aria-label={t('nav.signOut')}
                title={t('nav.signOut')}
                className="inline-flex size-8 items-center justify-center rounded-lg text-sidebar-muted transition-colors hover:bg-white/10 hover:text-white"
              >
                <LogOut className="size-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-dvh w-full overflow-x-clip bg-background lg:grid lg:grid-cols-[272px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh lg:block">{sidebarContent()}</aside>

      <div className="flex min-h-dvh min-w-0 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur">
          <div className="flex h-14 items-center gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label={t('nav.openMenu')}
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground lg:hidden"
            >
              <Menu className="size-4.5" aria-hidden="true" />
            </button>

            <span className="shrink-0 font-display text-sm font-semibold tracking-[0.16em] text-foreground lg:hidden">HADEER</span>

            <p className="hidden truncate text-sm font-medium text-muted-foreground lg:block">
              {activeItem ? t(activeItem.labelKey) : t('app.name')}
            </p>

            <div className="ms-auto flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-2">
              <PwaInstallButton />
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                title="WhatsApp: 0565633240"
                className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-brand/35 bg-brand-soft px-2.5 text-xs font-semibold text-brand-strong transition-colors hover:bg-brand hover:text-ink sm:px-3"
              >
                <MessageCircle className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">{lang === 'ar' ? 'واتساب الشركة' : 'WhatsApp'}</span>
              </a>
              {session.demo ? (
                <span className="hidden rounded-full border border-warning/25 bg-warning-soft px-2.5 py-1 text-[11px] font-medium leading-none text-warning sm:inline-flex">
                  {t('common.demoShort')}
                </span>
              ) : null}
              <span className="hidden sm:inline-flex">
                <PlanBadge plan={session.plan} />
              </span>
              <LanguageSwitcher />
              <form action={signOutAction} className="shrink-0 lg:hidden">
                <button
                  type="submit"
                  aria-label={t('nav.signOut')}
                  className="inline-flex size-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:text-foreground"
                >
                  <LogOut className="size-3.5" aria-hidden="true" />
                </button>
              </form>
            </div>
          </div>
        </header>

        <main className="min-w-0 flex-1 overflow-x-clip px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-6 lg:gap-8">{children}</div>
        </main>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={t('nav.openMenu')}>
          <button
            type="button"
            className="absolute inset-0 bg-ink/60"
            aria-label={t('nav.closeMenu')}
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 start-0 w-[84%] max-w-[300px] shadow-2xl">
            {sidebarContent(() => setOpen(false), () => setOpen(false))}
          </div>
        </div>
      ) : null}
    </div>
  )
}
