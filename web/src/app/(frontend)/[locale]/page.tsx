import { getDictionary } from '@/i18n/dictionaries'
import type { Locale } from '@/i18n/config'

export default async function Home({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const dict = await getDictionary(locale)
  return <h1>{dict.home.h1}</h1>
}
