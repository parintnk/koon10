import type { MetadataRoute } from 'next'
import { localizePath } from '@/i18n/routing'
import { siteConfig } from '@/site.config'

export function sitemapEntries(paths: string[]): MetadataRoute.Sitemap {
  return paths.map((p) => {
    const th = siteConfig.url + localizePath(p, 'th')
    return { url: th, alternates: { languages: { th, en: siteConfig.url + localizePath(p, 'en') } } }
  })
}

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapEntries(['/'])
}
