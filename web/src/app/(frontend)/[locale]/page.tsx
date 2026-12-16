import type { Metadata } from 'next'
import { getDictionary } from '@/i18n/dictionaries'
import type { Locale } from '@/i18n/config'
import { buildMetadata } from '@/seo/metadata'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const { meta } = await getDictionary(locale)
  return buildMetadata({ locale, path: '/', title: meta.title, description: meta.description })
}

export default async function Home({ params }: Props) {
  const { locale } = await params
  const dict = await getDictionary(locale)
  return <h1>{dict.home.h1}</h1>
}
