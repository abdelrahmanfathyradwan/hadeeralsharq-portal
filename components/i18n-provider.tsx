'use client'

import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { createTranslator, dict, type Lang, type Translator } from '@/lib/i18n'

type I18nValue = {
  lang: Lang
  t: Translator
}

const I18nContext = createContext<I18nValue | null>(null)

export function I18nProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const value = useMemo<I18nValue>(() => ({ lang, t: createTranslator(lang) }), [lang])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext)
  if (!value) {
    return { lang: 'ar', t: createTranslator('ar') }
  }
  return value
}

export function dictionaryFor(lang: Lang) {
  return dict[lang]
}
