import { cookies } from 'next/headers'
import { createTranslator, LANG_COOKIE, type Lang, type Translator } from './i18n'

export async function getLang(): Promise<Lang> {
  const cookieStore = await cookies()
  return cookieStore.get(LANG_COOKIE)?.value === 'en' ? 'en' : 'ar'
}

export function direction(lang: Lang) {
  return lang === 'ar' ? 'rtl' : 'ltr'
}

export async function getI18n(): Promise<{ lang: Lang; t: Translator; dir: 'rtl' | 'ltr' }> {
  const lang = await getLang()
  return { lang, t: createTranslator(lang), dir: direction(lang) }
}
