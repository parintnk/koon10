import type { Metadata } from 'next'
import { getDictionary } from '@/i18n/dictionaries'
import type { Locale } from '@/i18n/config'
import { localizePath } from '@/i18n/routing'
import { buildMetadata } from '@/seo/metadata'
import { JsonLd } from '@/seo/JsonLd'
import { faqJsonLd, websiteJsonLd } from '@/seo/jsonld'
import { Hero } from '@/components/home/Hero'
import { Services } from '@/components/home/Services'
import { AeoBand } from '@/components/home/AeoBand'
import { How } from '@/components/home/How'
import { Work } from '@/components/home/Work'
import { Plans } from '@/components/home/Plans'
import { Faq } from '@/components/home/Faq'
import { FinalCta } from '@/components/home/FinalCta'
import { ScrollReveal } from '@/components/home/ScrollReveal'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const { meta } = await getDictionary(locale)
  return buildMetadata({ locale, path: '/', title: meta.title, description: meta.description })
}

export default async function Home({ params }: Props) {
  const { locale } = await params
  const d = await getDictionary(locale)
  const audit = localizePath('/', locale) + '#audit'
  return (
    <main>
      <Hero t={d.hero} form={d.form} locale={locale} />
      <Services t={d.services} locale={locale} />
      <AeoBand t={d.aeo} audit={audit} />
      <How t={d.how} />
      <Work t={d.work} href={localizePath('/work', locale)} />
      <Plans t={d.plans} audit={audit} />
      <Faq t={d.faq} />
      <FinalCta t={d.final} form={d.hero.form} lead={d.form} locale={locale} />
      <ScrollReveal />
      <JsonLd data={websiteJsonLd(locale)} />
      <JsonLd data={faqJsonLd(d.faq.items)} />
    </main>
  )
}
