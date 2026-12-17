import type { Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { localizePath } from '@/i18n/routing'
import { JsonLd } from '@/seo/JsonLd'
import { breadcrumbJsonLd } from '@/seo/jsonld'
import { FeatureGrid, PageHero, Section, Stats, Steps } from '@/components/page/parts'
import { img } from '@/components/home/images'
import { Cta } from '@/components/content/content'
import { pageMetadata } from '@/components/page/meta'

export const generateMetadata = pageMetadata('about', '/about')

export default async function About({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const d = await getDictionary(locale)
  const p = d.pages.about
  const c = d.pages.common
  return (
    <main>
      <JsonLd data={breadcrumbJsonLd(locale, [{ name: c.home, path: '/' }, { name: p.crumb, path: '/about' }])} />
      <PageHero crumbs={[{ name: c.home, href: localizePath('/', locale) }, { name: p.crumb }]} h1={p.h1} intro={p.intro} kicker={p.crumb}
        image={{ src: img.about, alt: p.imageAlt }}>
        <a href={localizePath('/contact', locale)} className="btn mt-7">{d.nav.cta} <span>→</span></a>
      </PageHero>
      <Stats items={d.hero.stats.map(([b, s]) => ({ b, s }))} />
      <FeatureGrid items={p.sections.map((s) => ({ h2: s.h2, p: s.p, li: 'li' in s ? s.li : undefined }))} icons={['users', 'target', 'spark']} />
      <Section h2={d.how.h2} lead={d.how.lead} id="process">
        <Steps items={d.how.steps.map((s) => ({ h3: `${s.b} (${s.when})`, p: s.s }))} />
      </Section>
      <Cta locale={locale} title={d.blog.ctaTitle} button={d.blog.ctaButton} />
    </main>
  )
}
