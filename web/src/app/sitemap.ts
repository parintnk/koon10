import type { MetadataRoute } from 'next'
import { sitemapContent } from '@/lib/cms'
import { contentEntries, sitemapEntries } from '@/seo/sitemap'
import { STATIC_PATHS } from '@/i18n/pages'

// built on request from cached CMS data: the Docker build has no database
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [...sitemapEntries(STATIC_PATHS), ...contentEntries(await sitemapContent())]
}
