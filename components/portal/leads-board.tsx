'use client'

import { MessageCircle, Phone, Plus, UsersRound } from 'lucide-react'
import { useActionState, useState, useTransition } from 'react'
import { useI18n } from '@/components/i18n-provider'
import { Pill } from '@/components/portal/pill'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { createLeadAction, updateLeadStatusAction } from '@/lib/actions/leads'
import { formatDate } from '@/lib/format'
import type { LeadItem, LeadSource, LeadStatus } from '@/lib/types'

const STATUS_META: Record<LeadStatus, { ar: string; en: string; tone: 'brand' | 'navy' | 'warning' | 'success' | 'neutral' }> = {
  new: { ar: 'جديد', en: 'New', tone: 'brand' },
  contacted: { ar: 'تم التواصل', en: 'Contacted', tone: 'navy' },
  negotiating: { ar: 'قيد التفاوض', en: 'Negotiating', tone: 'warning' },
  won: { ar: 'تم التعاقد', en: 'Won', tone: 'success' },
  archived: { ar: 'مؤرشف', en: 'Archived', tone: 'neutral' },
}

const SOURCE_META: Record<LeadSource, { ar: string; en: string }> = {
  website: { ar: 'الموقع الإلكتروني', en: 'Website' },
  whatsapp: { ar: 'واتساب', en: 'WhatsApp' },
  phone: { ar: 'اتصال هاتفي', en: 'Phone call' },
  manual: { ar: 'إضافة يدوية', en: 'Manual' },
}

function normalizePhoneForWa(phone: string) {
  const digits = phone.replace(/[^0-9]/g, '')
  if (digits.startsWith('05')) return `966${digits.slice(1)}`
  return digits
}

function LeadRow({ lead }: { lead: LeadItem }) {
  const { lang } = useI18n()
  const isAr = lang === 'ar'
  const [pending, startTransition] = useTransition()
  const statusInfo = STATUS_META[lead.status]
  const sourceInfo = SOURCE_META[lead.source]
  const waNumber = normalizePhoneForWa(lead.phone)

  function onStatusChange(nextStatus: LeadStatus) {
    startTransition(async () => {
      await updateLeadStatusAction(lead.id, nextStatus)
    })
  }

  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-foreground">{lead.client_name}</h3>
            <Pill tone={statusInfo.tone}>{isAr ? statusInfo.ar : statusInfo.en}</Pill>
            <Pill tone="outline">{isAr ? sourceInfo.ar : sourceInfo.en}</Pill>
          </div>
          <p className="mt-1 text-sm font-medium text-brand-strong">{lead.service_type}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`tel:${lead.phone}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted"
            dir="ltr"
          >
            <Phone className="size-3.5 text-navy" aria-hidden="true" />
            <span>{lead.phone}</span>
          </a>
          {waNumber ? (
            <a
              href={`https://wa.me/${waNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-success-soft px-2.5 text-xs font-semibold text-success hover:opacity-90"
            >
              <MessageCircle className="size-3.5" aria-hidden="true" />
              <span>{isAr ? 'واتساب' : 'WhatsApp'}</span>
            </a>
          ) : null}
        </div>
      </div>

      {lead.notes ? <p className="text-sm leading-relaxed text-muted-foreground">{lead.notes}</p> : null}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3">
        <span className="text-xs text-muted-foreground">{formatDate(lead.created_at, lang)}</span>

        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>{isAr ? 'الحالة:' : 'Status:'}</span>
          <select
            value={lead.status}
            disabled={pending}
            onChange={(e) => onStatusChange(e.target.value as LeadStatus)}
            className="h-8 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-brand/30"
          >
            {(Object.keys(STATUS_META) as LeadStatus[]).map((key) => (
              <option key={key} value={key}>
                {isAr ? STATUS_META[key].ar : STATUS_META[key].en}
              </option>
            ))}
          </select>
        </label>
      </div>
    </article>
  )
}

export function LeadsBoard({ leads }: { leads: LeadItem[] }) {
  const { lang } = useI18n()
  const isAr = lang === 'ar'
  const [filter, setFilter] = useState<'all' | LeadStatus>('all')
  const [showForm, setShowForm] = useState(false)
  const [state, formAction, pending] = useActionState(createLeadAction, null)

  const filtered = filter === 'all' ? leads : leads.filter((l) => l.status === filter)
  const counts = {
    all: leads.length,
    new: leads.filter((l) => l.status === 'new').length,
    contacted: leads.filter((l) => l.status === 'contacted').length,
    won: leads.filter((l) => l.status === 'won').length,
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: isAr ? 'إجمالي العملاء' : 'Total leads', val: counts.all },
          { label: isAr ? 'طلبات جديدة' : 'New', val: counts.new },
          { label: isAr ? 'تم التواصل' : 'Contacted', val: counts.contacted },
          { label: isAr ? 'تم التعاقد' : 'Won deals', val: counts.won },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-border bg-card p-4">
            <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
            <p className="mt-2 font-display text-2xl font-bold tabular-nums text-foreground">{stat.val}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'new', 'contacted', 'negotiating', 'won'] as const).map((tab) => {
            const active = filter === tab
            const label = tab === 'all' ? (isAr ? 'الكل' : 'All') : isAr ? STATUS_META[tab].ar : STATUS_META[tab].en
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={
                  active
                    ? 'rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-white'
                    : 'rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground'
                }
              >
                {label}
              </button>
            )
          })}
        </div>

        <Button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="h-9 rounded-xl bg-brand px-4 text-xs font-semibold text-white hover:bg-brand-strong"
        >
          <Plus className="size-4" aria-hidden="true" />
          {isAr ? 'إضافة عميل محتمل' : 'Add Lead'}
        </Button>
      </div>

      {showForm ? (
        <form action={formAction} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h3 className="text-sm font-bold text-foreground">{isAr ? 'تسجيل عميل محتمل جديد' : 'Register New Lead'}</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="lead-name">{isAr ? 'اسم العميل / الجهة' : 'Client name'}</Label>
              <Input id="lead-name" name="client_name" required className="mt-1.5" placeholder={isAr ? 'مثال: شركة النخبة' : 'Client name'} />
            </div>
            <div>
              <Label htmlFor="lead-phone">{isAr ? 'رقم الجوال' : 'Phone number'}</Label>
              <Input id="lead-phone" name="phone" required dir="ltr" className="mt-1.5" placeholder="0550000000" />
            </div>
            <div>
              <Label htmlFor="lead-service">{isAr ? 'الخدمة المطلوبة' : 'Requested service'}</Label>
              <Input id="lead-service" name="service_type" required className="mt-1.5" placeholder={isAr ? 'تصميم فيلا / رفع مساحي / عزل...' : 'Service'} />
            </div>
            <div>
              <Label htmlFor="lead-source">{isAr ? 'مصدر التواصل' : 'Source'}</Label>
              <select
                id="lead-source"
                name="source"
                defaultValue="whatsapp"
                className="mt-1.5 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground"
              >
                <option value="whatsapp">{isAr ? 'واتساب' : 'WhatsApp'}</option>
                <option value="website">{isAr ? 'الموقع الإلكتروني' : 'Website'}</option>
                <option value="phone">{isAr ? 'اتصال هاتفي' : 'Phone call'}</option>
                <option value="manual">{isAr ? 'إضافة يدوية' : 'Manual'}</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="lead-notes">{isAr ? 'ملاحظات المشروع' : 'Notes'}</Label>
              <Textarea id="lead-notes" name="notes" rows={2} className="mt-1.5" placeholder={isAr ? 'تفاصيل الموقع أو المطلوب...' : 'Project details...'} />
            </div>
          </div>

          {state?.error ? (
            <p className="mt-3 text-xs font-medium text-brand-strong">
              {state.error === 'leads.form.required'
                ? isAr
                  ? 'تأكد من تعبئة الاسم ورقم الجوال والخدمة بشكل صحيح.'
                  : 'Please fill in valid client name, phone, and service.'
                : isAr
                  ? `تعذر الحفظ${state.detail ? `: ${state.detail}` : ''}`
                  : `Could not save${state.detail ? `: ${state.detail}` : ''}`}
            </p>
          ) : null}
          {state?.ok ? (
            <p className="mt-3 text-xs font-medium text-success">
              {isAr ? 'تم حفظ العميل المحتمل بنجاح.' : 'Lead saved successfully.'}
            </p>
          ) : null}

          <div className="mt-4 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="h-9 rounded-xl text-xs">
              {isAr ? 'إغلاق' : 'Close'}
            </Button>
            <Button type="submit" disabled={pending} className="h-9 rounded-xl bg-ink px-4 text-xs font-semibold text-white">
              {pending ? (isAr ? 'جارٍ الحفظ...' : 'Saving...') : isAr ? 'حفظ العميل' : 'Save Lead'}
            </Button>
          </div>
        </form>
      ) : null}

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border px-6 py-12 text-center">
          <UsersRound className="size-8 text-muted-foreground/60" aria-hidden="true" />
          <p className="mt-3 text-sm text-muted-foreground">
            {isAr ? 'لا توجد طلبات عملاء في هذا التصنيف حالياً.' : 'No leads in this filter yet.'}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((lead) => (
            <LeadRow key={lead.id} lead={lead} />
          ))}
        </div>
      )}
    </div>
  )
}
