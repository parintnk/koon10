import type { MetadataRoute } from 'next'
import { localizePath } from '@/i18n/routing'
import { siteConfig } from '@/site.config'

type Paths = { th?: string; en?: string }
// the root is the bare origin: no trailing slash in <loc>
const abs = (p: string) => siteConfig.url + (p === '/' ? '' : p)

function entries(paths: Paths, lastModified?: string): MetadataRoute.Sitemap {
  const languages: Record<string, string> = {}
  for (const l of ['th', 'en'] as const) if (paths[l]) languages[l] = abs(paths[l]!)
  languages['x-default'] = languages.th ?? languages.en
  return (['th', 'en'] as const)
    .filter((l) => paths[l])
    .map((l) => ({ url: languages[l], ...(lastModified ? { lastModified } : {}), alternates: { languages } }))
}

/** Static pages that exist in both locales at the same path. */
export const sitemapEntries = (paths: string[]): MetadataRoute.Sitemap =>
  paths.flatMap((p) => entries({ th: localizePath(p, 'th'), en: localizePath(p, 'en') }))

/** CMS documents: only the locales they are published in. */
export const contentEntries = (items: (Paths & { lastModified: string })[]): MetadataRoute.Sitemap =>
  items.flatMap(({ lastModified, ...paths }) => entries(paths, lastModified))
