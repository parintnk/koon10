import type { Metadata } from 'next'
import type { Locale } from '@/i18n/config'
import { getDictionary, type Dictionary } from '@/i18n/dictionaries'
import { buildMetadata } from '@/seo/metadata'

type PageKey = Exclude<keyof Dictionary['pages'], 'common'>

/** generateMetadata for a static page whose copy lives in dictionary `pages.<key>`. */
export const pageMetadata = (key: PageKey, path: string) =>
  async ({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> => {
    const { locale } = await params
    const p = (await getDictionary(locale)).pages[key]
    return buildMetadata({ locale, path, title: p.metaTitle, description: p.metaDescription })
  }
