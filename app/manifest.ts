import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'هدير الشرق · منصة النمو والسيو',
    short_name: 'Hadeer Portal',
    description: 'لوحة متابعة الموقع والعملاء المحتملين لشركة هدير الشرق للمقاولات العامة',
    start_url: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#f8fafc',
    theme_color: '#141619',
    dir: 'rtl',
    lang: 'ar',
    icons: [
      {
        src: '/icon.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  }
}
