import type { Metadata } from 'next'
import type { Locale } from '@/i18n/config'
import { localizePath } from '@/i18n/routing'
import { siteConfig } from '@/site.config'

const abs = (p: string) => siteConfig.url + p

export function buildMetadata({ locale, path, title, description, image = '/og-default.webp' }: {
  locale: Locale; path: string; title: string; description: string; image?: string
}): Metadata {
  const th = abs(localizePath(path, 'th'))
  const en = abs(localizePath(path, 'en'))
  const canonical = locale === 'th' ? th : en
  return {
    metadataBase: new URL(siteConfig.url),
    title,
    description,
    alternates: { canonical, languages: { th, en, 'x-default': th } },
    openGraph: {
      title, description, url: canonical, siteName: siteConfig.name, type: 'website',
      locale: locale === 'th' ? 'th_TH' : 'en_US',
      images: [{ url: image, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}
