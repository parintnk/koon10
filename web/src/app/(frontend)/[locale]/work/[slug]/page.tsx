import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getDictionary } from '@/i18n/dictionaries'
import type { Locale } from '@/i18n/config'
import { localizePath } from '@/i18n/routing'
import { caseStudyPaths, getCaseStudy } from '@/lib/cms'
import { buildMetadata } from '@/seo/metadata'
import { JsonLd } from '@/seo/JsonLd'
import { breadcrumbJsonLd } from '@/seo/jsonld'
import { Breadcrumbs, Cover, Cta, PostBody, decodeSlug } from '@/components/content/content'

export const dynamicParams = true
export function generateStaticParams() {
  return []
}

type Props = { params: Promise<{ locale: Locale; slug: string }> }

async function load(params: Props['params']) {
  const { locale, slug } = await params
  const cs = await getCaseStudy(locale, decodeSlug(slug)) // placeholders are never returned
  if (!cs) notFound()
  return { locale, cs, paths: await caseStudyPaths(cs.slug) }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, cs, paths } = await load(params)
  return buildMetadata({ locale, alternates: paths, title: cs.seo?.metaTitle || `${cs.title} | Koon10`, description: cs.seo?.metaDescription || cs.challenge || cs.title })
}

export default async function CaseStudyPage({ params }: Props) {
  const { locale, cs, paths } = await load(params)
  const { blog } = await getDictionary(locale)
  const path = paths[locale]!
  return (
    <main className="mx-auto max-w-[880px] px-5 pt-12 pb-20">
      {/* ponytail: /work index arrives with Plan 3; the crumb points at the homepage work section until then */}
      <Breadcrumbs items={[{ name: blog.home, href: localizePath('/', locale) }, { name: blog.work, href: localizePath('/', locale) + '#work' }, { name: cs.title }]} />
      <h1 className="mb-2 text-[38px] font-extrabold leading-tight">{cs.title}</h1>
      <p className="text-muted">{cs.client}{cs.industry ? ` · ${cs.industry}` : ''}</p>
      <Cover media={cs.cover} preload />
      {cs.results && cs.results.length > 0 && (
        <section className="my-8">
          <h2 className="mb-3 text-[24px] font-extrabold">{blog.results}</h2>
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {cs.results.map((r) => (
              <div key={r.label} className="rounded-2xl bg-soft p-4">
                <dd className="m-0 text-[28px] font-extrabold text-green">{r.value}</dd>
                <dt className="text-sm text-muted">{r.label}{r.period ? ` (${r.period})` : ''}</dt>
              </div>
            ))}
          </dl>
        </section>
      )}
      {cs.challenge && (<section className="my-8"><h2 className="mb-3 text-[24px] font-extrabold">{blog.challenge}</h2><p className="text-[17px] leading-[1.8]">{cs.challenge}</p></section>)}
      {cs.approach && (<section className="my-8"><h2 className="mb-3 text-[24px] font-extrabold">{blog.approach}</h2><PostBody data={cs.approach} /></section>)}
      {cs.testimonial?.quote && (
        <blockquote className="my-10 border-l-4 border-green pl-5 text-[19px] italic">
          “{cs.testimonial.quote}”
          {cs.testimonial.name && <footer className="mt-2 text-sm not-italic text-muted">{cs.testimonial.name}{cs.testimonial.role ? `, ${cs.testimonial.role}` : ''}</footer>}
        </blockquote>
      )}
      <Cta locale={locale} title={blog.ctaTitle} button={blog.ctaButton} />
      <JsonLd data={breadcrumbJsonLd(locale, [{ name: blog.home, path: '/' }, { name: blog.work, path: '/#work' }, { name: cs.title, path: path.replace(/^\/en/, '') }])} />
    </main>
  )
}
