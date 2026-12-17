import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { siteConfig } from '@/site.config'
import { buildMetadata } from '@/seo/metadata'
import { articleJsonLd, faqJsonLd, organizationJsonLd, serviceJsonLd } from '@/seo/jsonld'
import { JsonLd } from '@/seo/JsonLd'
import { contentEntries, sitemapEntries } from '@/seo/sitemap'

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
  it('lists both locales with alternates and x-default; the root has no trailing slash', () => {
    const e = sitemapEntries(['/'])
    expect(e.map((x) => x.url)).toEqual([u, `${u}/en`])
    expect(e[0].alternates?.languages).toEqual({ th: u, en: `${u}/en`, 'x-default': u })
  })
  it('content entries keep only the locales that exist, with lastModified', () => {
    const e = contentEntries([{ th: '/blog/b-th', lastModified: '2026-12-01T00:00:00.000Z' }])
    expect(e).toEqual([{ url: `${u}/blog/b-th`, lastModified: '2026-12-01T00:00:00.000Z', alternates: { languages: { th: `${u}/blog/b-th`, 'x-default': `${u}/blog/b-th` } } }])
    expect(contentEntries([{ en: '/en/blog/x', lastModified: 'z' }])[0].alternates?.languages).toEqual({ en: `${u}/en/blog/x`, 'x-default': `${u}/en/blog/x` })
  })
})

describe('per-document alternates', () => {
  it('lists only the locales present', () => {
    const m = buildMetadata({ locale: 'th', alternates: { th: '/blog/b-th' }, title: 'T', description: 'D' })
    expect(m.alternates?.canonical).toBe(`${u}/blog/b-th`)
    expect(m.alternates?.languages).toEqual({ th: `${u}/blog/b-th`, 'x-default': `${u}/blog/b-th` })
  })
  it('canonical is the current locale path', () => {
    const m = buildMetadata({ locale: 'en', alternates: { th: '/blog/a', en: '/en/blog/b' }, title: 'T', description: 'D', type: 'article' })
    expect(m.alternates?.canonical).toBe(`${u}/en/blog/b`)
    expect(m.openGraph).toMatchObject({ type: 'article', url: `${u}/en/blog/b` })
  })
})

describe('articleJsonLd', () => {
  const post = { title: 'T', excerpt: 'E', publishedAt: '2026-12-01T00:00:00.000Z', updatedAt: '2026-12-01T00:00:00.000Z', cover: null }
  it('a named author is a Person', () => {
    expect(articleJsonLd({ post: { ...post, author: 'Somchai' }, locale: 'en', path: '/en/blog/x' }).author).toEqual({ '@type': 'Person', name: 'Somchai' })
  })
  it('no author is the Organization, named inline (Rich Results needs author.name)', () => {
    expect(articleJsonLd({ post: { ...post, author: null }, locale: 'en', path: '/en/blog/x' }).author).toEqual({ '@type': 'Organization', '@id': `${u}/#org`, name: 'Koon10', url: `${u}/en` })
  })

  it('describes a post', () => {
    const a = articleJsonLd({
      post: { title: 'SEO คืออะไร', excerpt: 'E', publishedAt: '2026-12-01T00:00:00.000Z', updatedAt: '2026-12-02T00:00:00.000Z', author: null, cover: null },
      locale: 'th',
      path: '/blog/x',
    })
    expect(a).toMatchObject({
      '@type': 'Article', headline: 'SEO คืออะไร', description: 'E', inLanguage: 'th',
      datePublished: '2026-12-01T00:00:00.000Z', dateModified: '2026-12-02T00:00:00.000Z',
      author: { '@type': 'Organization', '@id': `${u}/#org`, name: 'Koon10', url: `${u}/` }, publisher: { '@id': `${u}/#org` },
      mainEntityOfPage: `${u}/blog/x`,
    })
  })
})

describe('serviceJsonLd', () => {
  it('is a Service offered by the org, with an Offer that links to pricing and has no price', () => {
    for (const [locale, pricing] of [['th', '/pricing'], ['en', '/en/pricing']] as const) {
      const j = serviceJsonLd({ locale, service: 'seo', name: 'SEO', description: 'D', offerName: 'Growth' }) as Record<string, any>
      expect(j['@type']).toBe('Service')
      expect(j.provider).toEqual({ '@id': `${u}/#org` })
      expect(j.offers.url).toBe(u + pricing)
      expect(j.url).toBe(u + (locale === 'th' ? '/services/seo' : '/en/services/seo'))
      expect(JSON.stringify(j)).not.toMatch(/"price/)
    }
  })
})
