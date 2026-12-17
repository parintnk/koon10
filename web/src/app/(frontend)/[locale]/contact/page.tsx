import type { Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { localizePath } from '@/i18n/routing'
import { siteConfig } from '@/site.config'
import { JsonLd } from '@/seo/JsonLd'
import { breadcrumbJsonLd } from '@/seo/jsonld'
import { PageHero } from '@/components/page/parts'
import { pageMetadata } from '@/components/page/meta'
import { LeadForm } from '@/components/leads/LeadForm'

export const generateMetadata = pageMetadata('contact', '/contact')

type Props = { params: Promise<{ locale: Locale }>; searchParams: Promise<Record<string, string | string[] | undefined>> }
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''

export default async function Contact({ params, searchParams }: Props) {
  const { locale } = await params
  const sp = await searchParams
  const d = await getDictionary(locale)
  const p = d.pages.contact
  const c = d.pages.common
  const { contacts } = siteConfig
  // ?website= comes from the homepage step-1 form without JS: only ever an input value, never markup or a link
  const website = one(sp.website).trim().slice(0, 300)
  const error = one(sp.error)
  const formError = error === 'rate' || error === 'server' ? d.form.errors[error] : error ? p.fieldsError : null
  return (
    <main>
      <JsonLd data={breadcrumbJsonLd(locale, [{ name: c.home, path: '/' }, { name: p.crumb, path: '/contact' }])} />
      <PageHero crumbs={[{ name: c.home, href: localizePath('/', locale) }, { name: p.crumb }]} h1={p.h1} intro={p.intro} />
      <section className="!pt-14">
        <div className="wrap grid gap-14 md:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 className="!text-[clamp(24px,2.6vw,32px)]">{p.channelsTitle}</h2>
            <ul className="mt-6 grid list-none gap-4 p-0 text-[18px]">
              <li><small className="block text-muted">LINE</small><a href={contacts.lineUrl}>{contacts.lineId}</a></li>
              <li><small className="block text-muted">{d.form.phone}</small><a href={`tel:${contacts.phone}`}>{contacts.phone}</a></li>
              <li><small className="block text-muted">{d.footer.email}</small><a href={`mailto:${contacts.email}`}>{contacts.email}</a></li>
            </ul>
          </div>
          <div id="lead">
            {sp.sent ? (
              <div className="lead-done" role="status">
                <p className="lead-done-title">{d.form.successTitle}</p>
                <p>{d.form.successBody}</p>
              </div>
            ) : (
              <>
                <h2 className="mb-6 !text-[clamp(24px,2.6vw,32px)]">{p.formTitle}</h2>
                {formError && <p className="lead-err mb-4" role="alert">{formError}</p>}
                <LeadForm variant="full" locale={locale} t={d.form} defaults={{ website }} renderedAt={Date.now()} />
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
