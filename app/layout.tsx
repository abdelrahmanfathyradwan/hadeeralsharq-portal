import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Archivo, IBM_Plex_Sans_Arabic } from 'next/font/google'
import { I18nProvider } from '@/components/i18n-provider'
import { PwaRegister } from '@/components/portal/pwa-install'
import { createTranslator } from '@/lib/i18n'
import { getLang } from '@/lib/i18n-server'
import './globals.css'

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plex-arabic',
  display: 'swap',
})

const archivo = Archivo({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-archivo',
  display: 'swap',
})

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang()
  const t = createTranslator(lang)
  return {
    title: {
      default: `${t('app.name')} · هدير الشرق`,
      template: `%s · ${t('app.name')}`,
    },
    description: t('meta.description'),
    applicationName: t('app.name'),
    appleWebApp: {
      capable: true,
      title: 'ARDON Portal',
      statusBarStyle: 'default',
    },
    icons: {
      icon: '/icon.png',
      apple: '/icon.png',
    },
    robots: { index: false, follow: false, nocache: true },
  }
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#141619',
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const lang = await getLang()

  return (
    <html
      lang={lang}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className={`${plexArabic.variable} ${archivo.variable} bg-background`}
    >
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <PwaRegister />
        <I18nProvider lang={lang}>{children}</I18nProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
