import type { Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { localizePath } from '@/i18n/routing'
import { listCaseStudies } from '@/lib/cms'
import { JsonLd } from '@/seo/JsonLd'
import { breadcrumbJsonLd } from '@/seo/jsonld'
import { PageHero } from '@/components/page/parts'
import { pageMetadata } from '@/components/page/meta'
import { Work } from '@/components/home/Work'

// built on request from cached CMS data: the Docker build has no database
export const dynamic = 'force-dynamic'
export const generateMetadata = pageMetadata('work', '/work')

export default async function WorkIndex({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const d = await getDictionary(locale)
  const p = d.pages.work
  const c = d.pages.common
  const items = await listCaseStudies(locale)
  return (
    <main>
      <JsonLd data={breadcrumbJsonLd(locale, [{ name: c.home, path: '/' }, { name: p.crumb, path: '/work' }])} />
      <PageHero crumbs={[{ name: c.home, href: localizePath('/', locale) }, { name: p.crumb }]} h1={p.h1} intro={p.intro} />
      {items.length ? (
        <section>
          <ul className="wrap grid list-none gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((cs) => (
              <li key={cs.id} className="rounded-2xl border border-line bg-white p-6">
                <small className="text-muted">{[cs.client, cs.industry].filter(Boolean).join(' · ')}</small>
                <h2 className="mt-2 !text-[22px]"><a href={localizePath(`/work/${cs.slug}`, locale)} className="text-navy no-underline">{cs.title}</a></h2>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <>
          <p className="wrap pt-10 text-[18px] text-muted">{p.empty}</p>
          <Work t={d.work} />
        </>
      )}
    </main>
  )
}
