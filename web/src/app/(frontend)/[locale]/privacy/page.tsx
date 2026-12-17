import type { Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { localizePath } from '@/i18n/routing'
import { siteConfig } from '@/site.config'
import { JsonLd } from '@/seo/JsonLd'
import { breadcrumbJsonLd } from '@/seo/jsonld'
import { PageHero, Section } from '@/components/page/parts'
import { pageMetadata } from '@/components/page/meta'

export const generateMetadata = pageMetadata('privacy', '/privacy')

const OPT_OUT = 'https://tools.google.com/dlpage/gaoptout'

export default async function Privacy({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const d = await getDictionary(locale)
  const p = d.pages.privacy
  const c = d.pages.common
  const { email } = siteConfig.contacts
  return (
    <main>
      <JsonLd data={breadcrumbJsonLd(locale, [{ name: c.home, path: '/' }, { name: p.crumb, path: '/privacy' }])} />
      <PageHero crumbs={[{ name: c.home, href: localizePath('/', locale) }, { name: p.crumb }]} h1={p.h1} intro={p.updated} kicker={p.crumb} />
      {p.sections.map((s, i) => (
        <Section key={s.h2} h2={s.h2}>
          <p className="m-0">{s.p}</p>
          {'li' in s && s.li && <ul className="mt-4 grid gap-2 pl-5">{s.li.map((x) => <li key={x}>{x}</li>)}</ul>}
          {s.p.includes('Google Analytics') && <p className="mt-4"><a href={OPT_OUT} rel="noopener">{p.optOut}</a></p>}
          {i === p.sections.length - 1 && <p className="mt-4">{p.contact}: <a href={`mailto:${email}`}>{email}</a></p>}
        </Section>
      ))}
    </main>
  )
}
