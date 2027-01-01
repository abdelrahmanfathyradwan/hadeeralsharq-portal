'use client'

import { AlertCircle, CheckCircle2, Send } from 'lucide-react'
import { useActionState, useState } from 'react'
import { useI18n } from '@/components/i18n-provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { submitRequestAction } from '@/lib/actions/requests'
import { cn } from '@/lib/utils'
import type { RequestType } from '@/lib/types'

const TYPES: RequestType[] = ['new_project', 'update_info', 'note']
const CATEGORIES = ['villas', 'commercial', 'industrial', 'interior'] as const
const SCOPES = ['design', 'design_supervision', 'design_build'] as const

export function RequestForm({ demo }: { demo: boolean }) {
  const { t } = useI18n()
  const [state, formAction, pending] = useActionState(submitRequestAction, null)
  const [type, setType] = useState<RequestType>('new_project')

  if (state?.ok) {
    return (
      <div className="flex flex-col items-center gap-2 px-5 py-10 text-center sm:px-6">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-success-soft text-success">
          <CheckCircle2 className="size-6" aria-hidden="true" />
        </span>
        <p role="status" className="text-base font-semibold text-foreground">
          {t('requests.form.successTitle')}
        </p>
        <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">{t('requests.form.successDesc')}</p>
        <Button
          type="button"
          variant="outline"
          onClick={() => window.location.reload()}
          className="mt-3 h-9 rounded-xl border-border px-4 text-xs font-semibold"
        >
          {t('requests.form.another')}
        </Button>
      </div>
    )
  }

  return (
    <form action={formAction} className="flex flex-col gap-4 p-5 sm:p-6" noValidate>
      {state?.error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-brand/20 bg-brand-soft px-3 py-2.5 text-xs leading-relaxed text-brand-strong"
        >
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>{t(state.error)}</span>
        </div>
      ) : null}

      <fieldset>
        <legend className="mb-1.5 text-xs font-medium text-muted-foreground">{t('requests.form.type')}</legend>
        <div className="grid gap-1 rounded-xl bg-muted p-1 sm:grid-cols-3">
          {TYPES.map((option) => {
            const active = type === option
            return (
              <label
                key={option}
                className={cn(
                  'flex cursor-pointer items-center justify-center rounded-lg px-2 py-2 text-center text-xs font-medium leading-snug transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                  active ? 'bg-card text-foreground shadow-sm ring-1 ring-border' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <input
                  type="radio"
                  name="request_type"
                  value={option}
                  checked={active}
                  onChange={() => setType(option)}
                  className="sr-only"
                />
                {t(`requests.type.${option}`)}
              </label>
            )
          })}
        </div>
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="request-title">{t('requests.form.titleLabel')}</Label>
        <Input
          id="request-title"
          name="title"
          required
          minLength={3}
          maxLength={140}
          placeholder={t('requests.form.titlePlaceholder')}
          className="h-10 px-3 text-sm"
        />
      </div>

      {type !== 'note' ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="request-category">{t('requests.form.category')}</Label>
            <Select id="request-category" name="category" defaultValue="villas" className="h-10">
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {t(`requests.category.${category}`)}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="request-scope">{t('requests.form.scope')}</Label>
            <Select id="request-scope" name="scope" defaultValue="design" className="h-10">
              {SCOPES.map((scope) => (
                <option key={scope} value={scope}>
                  {t(`requests.scope.${scope}`)}
                </option>
              ))}
            </Select>
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="request-notes">{t('requests.form.notes')}</Label>
        <Textarea
          id="request-notes"
          name="notes"
          rows={4}
          maxLength={4000}
          placeholder={t('requests.form.notesPlaceholder')}
          className="min-h-24 px-3 py-2 text-sm"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="request-images">{t('requests.form.images')}</Label>
        <input
          id="request-images"
          name="images"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          disabled={demo}
          aria-describedby="request-images-hint"
          className="block w-full cursor-pointer rounded-lg border border-dashed border-input bg-muted/40 px-3 py-2.5 text-xs text-muted-foreground file:me-3 file:rounded-md file:border-0 file:bg-card file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-foreground hover:border-brand/40 disabled:cursor-not-allowed disabled:opacity-60"
        />
        <p id="request-images-hint" className="text-[11px] leading-relaxed text-muted-foreground">
          {demo ? t('requests.form.imagesDemoOff') : t('requests.form.imagesHint')}
        </p>
      </div>

      <Button
        type="submit"
        disabled={pending}
        className="mt-1 h-11 w-full rounded-xl bg-brand text-sm font-semibold text-white hover:bg-brand-strong"
      >
        <Send className="size-4" aria-hidden="true" />
        {pending ? t('requests.form.submitting') : t('requests.form.submit')}
      </Button>
    </form>
  )
}
