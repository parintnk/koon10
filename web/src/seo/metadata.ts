import type { Metadata } from 'next'
import type { Locale } from '@/i18n/config'
import { localizePath } from '@/i18n/routing'
import { siteConfig } from '@/site.config'

const abs = (p: string) => siteConfig.url + p

/**
 * `path` pairs the same path in both locales (static pages). CMS documents pass `alternates`
 * instead: only the locales they exist in, each with its own (percent-encoded) path.
 */
export function buildMetadata({ locale, path, alternates, title, description, image = '/og-default.webp', type = 'website' }: {
  locale: Locale; path?: string; alternates?: { th?: string; en?: string }; title: string; description: string; image?: string
  type?: 'website' | 'article'
}): Metadata {
  const pair = alternates ?? { th: localizePath(path ?? '/', 'th'), en: localizePath(path ?? '/', 'en') }
  const languages: Record<string, string> = {}
  for (const l of ['th', 'en'] as const) if (pair[l]) languages[l] = abs(pair[l]!)
  languages['x-default'] = languages.th ?? languages.en
  const canonical = languages[locale] ?? languages['x-default']
  return {
    metadataBase: new URL(siteConfig.url),
    title,
    description,
    alternates: { canonical, languages },
    openGraph: {
      title, description, url: canonical, siteName: siteConfig.name, type,
      locale: locale === 'th' ? 'th_TH' : 'en_US',
      images: [{ url: image, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}
