'use client'

import { Check, Copy, ExternalLink, Globe, MessageCircle, Phone } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/components/i18n-provider'
import { cn } from '@/lib/utils'

function CopyValueButton({ value, labelAr, labelEn }: { value: string; labelAr: string; labelEn: string }) {
  const { lang } = useI18n()
  const [copied, setCopied] = useState(false)

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={onCopy}
      className={cn(
        'h-9 rounded-xl px-3 text-xs font-semibold',
        copied && 'border-success/30 bg-success-soft text-success hover:bg-success-soft',
      )}
    >
      {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
      {copied ? (lang === 'ar' ? 'تم النسخ' : 'Copied') : lang === 'ar' ? labelAr : labelEn}
    </Button>
  )
}

export function CompanyHubCards() {
  const { lang } = useI18n()
  const isAr = lang === 'ar'

  const dailyLinks = [
    {
      title: isAr ? 'الموقع الرسمي (hadeer-alsharq.com)' : 'Official Website',
      desc: isAr ? 'تصفح الموقع الرسمي لشركة هدير الشرق للمقاولات العامة' : 'Browse Hadeer Alsharq official website',
      href: 'https://www.hadeer-alsharq.com/',
      icon: Globe,
      accent: 'bg-brand-soft text-brand-strong',
    },
    {
      title: isAr ? 'واتساب الشركة المباشر (0565633240)' : 'Direct WhatsApp (0565633240)',
      desc: isAr ? 'فتح محادثة الواتساب الرسمية لاستقبال العملاء' : 'Open official company WhatsApp chat',
      href: 'https://wa.me/966565633240',
      icon: MessageCircle,
      accent: 'bg-success-soft text-success',
    },
    {
      title: isAr ? 'الاتصال الهاتفي (0565633240)' : 'Direct Phone (0565633240)',
      desc: isAr ? 'رقم التواصل المباشر للمشاريع والاستفسارات' : 'Direct phone for projects and inquiries',
      href: 'tel:+966565633240',
      icon: Phone,
      accent: 'bg-navy-soft text-navy',
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
        <h2 className="text-base font-bold text-foreground sm:text-lg">
          {isAr ? 'مركز الروابط اليومية — هدير الشرق' : 'Daily Quick Links — Hadeer Alsharq'}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {isAr
            ? 'وصول سريع بضغطة واحدة لموقع الشركة وقنوات التواصل الرسمية.'
            : 'One-click access to company website and official communication channels.'}
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {dailyLinks.map((item) => {
            const Icon = item.icon
            return (
              <a
                key={item.title}
                href={item.href}
                target={item.href.startsWith('http') ? '_blank' : undefined}
                rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="group flex flex-col justify-between gap-3 rounded-xl border border-border/80 bg-background/60 p-4 transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:bg-card hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className={cn('inline-flex size-10 shrink-0 items-center justify-center rounded-xl', item.accent)}>
                    <Icon className="size-4.5" aria-hidden="true" />
                  </span>
                  <ExternalLink className="size-4 text-muted-foreground transition-colors group-hover:text-brand-strong" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.desc}</p>
                </div>
              </a>
            )
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
        <h2 className="text-base font-bold text-foreground sm:text-lg">
          {isAr ? 'مشاركة رابط التواصل السريع مع العملاء' : 'Quick Share Links for Clients'}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {isAr
            ? 'انسخ رابط الواتساب أو الموقع لإرساله مباشرة لأي عميل.'
            : 'Copy WhatsApp or website link to send straight to clients.'}
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <CopyValueButton value="https://wa.me/966565633240" labelAr="نسخ رابط الواتساب" labelEn="Copy WhatsApp Link" />
          <CopyValueButton value="https://www.hadeer-alsharq.com/" labelAr="نسخ رابط الموقع" labelEn="Copy Website Link" />
          <CopyValueButton value="0565633240" labelAr="نسخ رقم الجوال" labelEn="Copy Phone Number" />
        </div>
      </section>
    </div>
  )
}
