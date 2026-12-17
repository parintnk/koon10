import { randomUUID } from 'node:crypto'
import { cookies } from 'next/headers'
import { DRAFT_COOKIE, decodeDraft } from '@/lib/leadDraft'
import type { Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { localizePath } from '@/i18n/routing'
import { siteConfig } from '@/site.config'
import { JsonLd } from '@/seo/JsonLd'
import { breadcrumbJsonLd } from '@/seo/jsonld'
import { LeadBand, PageHero } from '@/components/page/parts'
import { Icon } from '@/components/page/icons'
import { img } from '@/components/home/images'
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
  const draft = decodeDraft((await cookies()).get(DRAFT_COOKIE)?.value) // a no-JS post the server refused: refill it
  const formError = error === 'rate' || error === 'server' ? d.form.errors[error] : error ? p.fieldsError : null
  return (
    <main>
      <JsonLd data={breadcrumbJsonLd(locale, [{ name: c.home, path: '/' }, { name: p.crumb, path: '/contact' }])} />
      <PageHero crumbs={[{ name: c.home, href: localizePath('/', locale) }, { name: p.crumb }]} h1={p.h1} intro={p.intro} kicker={p.crumb}
        image={{ src: img.contact, alt: p.imageAlt }} />
      <section className="!pt-14 !pb-6">
        <ul className="wrap grid list-none gap-4 p-0 md:grid-cols-3" aria-label={p.channelsTitle}>
          <li><a className="channel" href={contacts.lineUrl}><span className="feat-icon"><Icon name="chat" /></span><span><small>LINE</small><b>{contacts.lineId}</b></span></a></li>
          <li><a className="channel" href={`tel:${contacts.phone}`}><span className="feat-icon"><Icon name="phone" /></span><span><small>{d.form.phone}</small><b>{contacts.phone}</b></span></a></li>
          <li><a className="channel" href={`mailto:${contacts.email}`}><span className="feat-icon"><Icon name="mail" /></span><span><small>{d.footer.email}</small><b>{contacts.email}</b></span></a></li>
        </ul>
      </section>
      <LeadBand h2={p.formTitle} p={d.final.p} ticks={d.final.ticks}>
        {sp.sent ? (
          <div className="lead-done" role="status">
            <p className="lead-done-title">{d.form.successTitle}</p>
            <p>{d.form.successBody}</p>
          </div>
        ) : (
          <>
            {formError && <p className="lead-err mb-4" role="alert">{formError}</p>}
            <LeadForm variant="full" locale={locale} t={d.form} defaults={{ ...draft.values, website: website || draft.values.website, sourcePath: draft.from }} renderedAt={Date.now()} submissionId={randomUUID()} />
          </>
        )}
      </LeadBand>
    </main>
  )
}
