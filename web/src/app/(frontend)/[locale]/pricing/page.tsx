import type { Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { localizePath } from '@/i18n/routing'
import { JsonLd } from '@/seo/JsonLd'
import { breadcrumbJsonLd, faqJsonLd } from '@/seo/jsonld'
import { FaqList, PageHero, Stats } from '@/components/page/parts'
import { img } from '@/components/home/images'
import { pageMetadata } from '@/components/page/meta'
import { Plans } from '@/components/home/Plans'

export const generateMetadata = pageMetadata('pricing', '/pricing')

export default async function Pricing({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const d = await getDictionary(locale)
  const p = d.pages.pricing
  const c = d.pages.common
  return (
    <main>
      <JsonLd data={breadcrumbJsonLd(locale, [{ name: c.home, path: '/' }, { name: p.crumb, path: '/pricing' }])} />
      <JsonLd data={faqJsonLd(p.faq)} />
      <PageHero crumbs={[{ name: c.home, href: localizePath('/', locale) }, { name: p.crumb }]} h1={p.h1} intro={p.intro} kicker={p.crumb}
        image={{ src: img.final, alt: d.final.alt }} />
      <Stats items={d.hero.stats.map(([b, s]) => ({ b, s }))} />
      <Plans t={d.plans} audit={localizePath('/contact', locale)} />
      <FaqList title={c.faqTitle} items={p.faq} />
    </main>
  )
}
