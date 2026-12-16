import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { siteConfig } from '@/site.config'
import { buildMetadata } from '@/seo/metadata'
import { faqJsonLd, organizationJsonLd } from '@/seo/jsonld'
import { JsonLd } from '@/seo/JsonLd'
import { sitemapEntries } from '@/app/sitemap'

const u = siteConfig.url

describe('buildMetadata', () => {
  it('sets canonical and hreflang alternates', () => {
    const m = buildMetadata({ locale: 'en', path: '/services/seo', title: 'T', description: 'D' })
    expect(m.alternates?.canonical).toBe(`${u}/en/services/seo`)
    expect(m.alternates?.languages).toEqual({ th: `${u}/services/seo`, en: `${u}/en/services/seo`, 'x-default': `${u}/services/seo` })
  })
  it('Thai home canonical is the root', () => {
    expect(buildMetadata({ locale: 'th', path: '/', title: 'T', description: 'D' }).alternates?.canonical).toBe(`${u}/`)
  })
})

describe('jsonld', () => {
  it('builds FAQPage', () => {
    expect(faqJsonLd([{ q: 'Q', a: 'A' }])).toMatchObject({ '@type': 'FAQPage', mainEntity: [{ '@type': 'Question', name: 'Q', acceptedAnswer: { '@type': 'Answer', text: 'A' } }] })
  })
  it('organization is a ProfessionalService with contacts from config', () => {
    const o = organizationJsonLd('th') as Record<string, unknown>
    expect(o['@type']).toEqual(['Organization', 'ProfessionalService'])
    expect(o.email).toBe(siteConfig.contacts.email)
  })
  it('escapes </script>', () => {
    expect(renderToStaticMarkup(<JsonLd data={{ x: '</script>' }} />)).not.toContain('</script></script>')
  })
})

describe('sitemap', () => {
  it('adds language alternates', () => {
    expect(sitemapEntries(['/'])[0].alternates?.languages).toEqual({ th: `${u}/`, en: `${u}/en` })
  })
})
