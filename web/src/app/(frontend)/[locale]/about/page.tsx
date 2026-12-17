import type { Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { localizePath } from '@/i18n/routing'
import { JsonLd } from '@/seo/JsonLd'
import { breadcrumbJsonLd } from '@/seo/jsonld'
import { PageHero, Section, Steps } from '@/components/page/parts'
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
      <PageHero crumbs={[{ name: c.home, href: localizePath('/', locale) }, { name: p.crumb }]} h1={p.h1} intro={p.intro}>
        <a href={localizePath('/contact', locale)} className="btn mt-7">{d.nav.cta} <span>→</span></a>
      </PageHero>
      {p.sections.map((s) => (
        <Section key={s.h2} h2={s.h2}>
          <p className="m-0">{s.p}</p>
          {'li' in s && s.li && <ul className="mt-4 grid gap-2 pl-5">{s.li.map((x) => <li key={x}>{x}</li>)}</ul>}
        </Section>
      ))}
      <Section h2={d.how.h2} lead={d.how.lead} id="process">
        <Steps items={d.how.steps.map((s) => ({ h3: `${s.b} (${s.when})`, p: s.s }))} />
      </Section>
    </main>
  )
}
