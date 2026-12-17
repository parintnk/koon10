import type { Locale } from '@/i18n/config'
import { localizePath } from '@/i18n/routing'
import { siteConfig } from '@/site.config'

const { url, contacts, org, socials, name } = siteConfig

export function organizationJsonLd(locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'ProfessionalService'],
    '@id': `${url}/#org`,
    name,
    legalName: org.legalName,
    url: url + localizePath('/', locale),
    logo: url + org.logo,
    email: contacts.email,
    telephone: contacts.phone,
    areaServed: org.areaServed,
    ...(org.foundingYear ? { foundingDate: String(org.foundingYear) } : {}),
    sameAs: [contacts.lineUrl, ...socials.map((s) => s.url)].filter((u) => u.startsWith('http')),
  }
}

export function websiteJsonLd(locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${url}/#website`,
    name,
    url: url + localizePath('/', locale),
    inLanguage: locale,
    publisher: { '@id': `${url}/#org` },
  }
}

export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
  }
}

export function breadcrumbJsonLd(locale: Locale, crumbs: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: url + localizePath(c.path, locale) })),
  }
}

type ArticleSource = {
  title: string; excerpt: string; publishedAt: string; updatedAt: string
  author?: string | null; cover?: { url?: string | null } | number | string | null
}

export function articleJsonLd({ post, locale, path }: { post: ArticleSource; locale: Locale; path: string }) {
  const image = typeof post.cover === 'object' && post.cover?.url ? url + post.cover.url : `${url}/og-default.webp`
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    inLanguage: locale,
    author: post.author ? { '@type': 'Person', name: post.author } : { '@type': 'Organization', '@id': `${url}/#org`, name, url: url + localizePath('/', locale) },
    publisher: { '@id': `${url}/#org` },
    image,
    mainEntityOfPage: url + path,
  }
}

/** A service page's Service with the matching plan as an Offer. No price until real prices exist (spec §6). */
export function serviceJsonLd({ locale, service, name, description, offerName }: {
  locale: Locale; service: string; name: string; description: string; offerName: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    description,
    serviceType: name,
    url: url + localizePath(`/services/${service}`, locale),
    provider: { '@id': `${url}/#org` },
    areaServed: 'TH',
    offers: { '@type': 'Offer', name: offerName, url: url + localizePath('/pricing', locale), availability: 'https://schema.org/InStock' },
  }
}
