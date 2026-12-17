import type { Metadata } from 'next'
import { getDictionary } from '@/i18n/dictionaries'
import type { Locale } from '@/i18n/config'
import { SERVICES, type Service } from '@/i18n/pages'
import { localizePath } from '@/i18n/routing'
import { buildMetadata } from '@/seo/metadata'
import { JsonLd } from '@/seo/JsonLd'
import { breadcrumbJsonLd, faqJsonLd, serviceJsonLd } from '@/seo/jsonld'
import { FaqList, PageHero, Section, Steps } from '@/components/page/parts'
import { LeadForm } from '@/components/leads/LeadForm'

type Props = { params: Promise<{ locale: Locale; service: Service }> }

// a fixed list: safe on this segment only (on the [locale] layout it 404'd every CMS slug, Plan 2 Task 9)
export const dynamicParams = false
export const generateStaticParams = () => SERVICES.map((service) => ({ service }))

const ARTICLE: Partial<Record<Service, Record<Locale, string>>> = {
  seo: { th: '/blog/seo-คืออะไร', en: '/blog/what-is-seo' },
  aeo: { th: '/blog/aeo-คืออะไร', en: '/blog/what-is-aeo' },
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, service } = await params
  const p = (await getDictionary(locale)).servicePages[service]
  return buildMetadata({ locale, path: `/services/${service}`, title: p.metaTitle, description: p.metaDescription })
}

export default async function ServicePage({ params }: Props) {
  const { locale, service } = await params
  const d = await getDictionary(locale)
  const p = d.servicePages[service]
  const c = d.pages.common
  const path = `/services/${service}`
  const article = ARTICLE[service]?.[locale]
  return (
    <main>
      <JsonLd data={serviceJsonLd({ locale, service, name: p.crumb, description: p.answer, offerName: p.plan })} />
      <JsonLd data={breadcrumbJsonLd(locale, [{ name: c.home, path: '/' }, { name: p.crumb, path }])} />
      <JsonLd data={faqJsonLd(p.faq)} />
      <PageHero crumbs={[{ name: c.home, href: localizePath('/', locale) }, { name: p.crumb }]} h1={p.h1} intro={p.answer}>
        <a href="#lead" className="btn mt-7">{p.formTitle} <span>→</span></a>
      </PageHero>
      {p.sections.map((s) => (
        <Section key={s.h2} h2={s.h2}>
          <p className="m-0">{s.p}</p>
          {'li' in s && s.li && <ul className="mt-4 grid gap-2 pl-5">{s.li.map((x) => <li key={x}>{x}</li>)}</ul>}
        </Section>
      ))}
      <Section h2={d.how.h2} lead={d.how.lead} id="process">
        <Steps items={p.steps} />
        <p className="mt-8 text-[17px]">
          <a href={localizePath('/pricing', locale)} className="link">{d.plans.h2}: {p.plan} →</a>
          {article && <> · <a href={localizePath(article, locale)} className="link">{d.blog.readMore} →</a></>}
        </p>
      </Section>
      <FaqList title={c.faqTitle} items={p.faq} />
      <section id="lead" className="bg-soft">
        <div className="wrap max-w-[760px]">
          <h2>{p.formTitle}</h2>
          <p className="mb-6 text-muted">{p.formIntro}</p>
          <LeadForm variant="full" locale={locale} t={d.form} defaults={{ service }} />
        </div>
      </section>
    </main>
  )
}
