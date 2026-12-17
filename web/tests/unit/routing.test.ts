import { describe, expect, it } from 'vitest'
import { localizePath, routeRequest } from '@/i18n/routing'

describe('routeRequest', () => {
  it('rewrites unprefixed Thai paths', () => {
    expect(routeRequest('/', '')).toEqual({ action: 'rewrite', to: '/th' })
    expect(routeRequest('/services/seo', '?a=1')).toEqual({ action: 'rewrite', to: '/th/services/seo?a=1' })
  })
  it('passes English through', () => {
    expect(routeRequest('/en', '')).toEqual({ action: 'next' })
    expect(routeRequest('/en/services/seo', '')).toEqual({ action: 'next' })
  })
  it('treats look-alike prefixes as Thai', () => {
    expect(routeRequest('/enterprise', '')).toEqual({ action: 'rewrite', to: '/th/enterprise' })
    expect(routeRequest('/en-us', '')).toEqual({ action: 'rewrite', to: '/th/en-us' })
  })
  it('redirects /th to unprefixed, keeping the query', () => {
    expect(routeRequest('/th', '')).toEqual({ action: 'redirect', to: '/', status: 301 })
    expect(routeRequest('/th/services', '?x=1')).toEqual({ action: 'redirect', to: '/services?x=1', status: 301 })
  })
  it('rewrites encoded Thai segments once', () => {
    expect(routeRequest('/blog/seo-%E0%B8%84', '')).toEqual({ action: 'rewrite', to: '/th/blog/seo-%E0%B8%84' })
  })
  it('passes system paths and files through', () => {
    for (const p of ['/admin', '/admin/x', '/api/x', '/_next/static/a.js', '/media/a.webp', '/favicon.ico', '/robots.txt', '/sitemap.xml', '/llms.txt'])
      expect(routeRequest(p, '')).toEqual({ action: 'next' })
  })
})

describe('localizePath', () => {
  it('prefixes English only', () => {
    expect(localizePath('/', 'en')).toBe('/en')
    expect(localizePath('/services/seo', 'en')).toBe('/en/services/seo')
    expect(localizePath('/x', 'th')).toBe('/x')
    expect(localizePath('/', 'th')).toBe('/')
  })
})

describe('review fixes', () => {
  it('rewrites dotted slugs and look-alike api/admin prefixes to Thai', () => {
    expect(routeRequest('/blog/v1.2', '')).toEqual({ action: 'rewrite', to: '/th/blog/v1.2' })
    expect(routeRequest('/apis', '')).toEqual({ action: 'rewrite', to: '/th/apis' })
    expect(routeRequest('/administrator-guide', '')).toEqual({ action: 'rewrite', to: '/th/administrator-guide' })
    expect(routeRequest('/robots.txt', '')).toEqual({ action: 'next' })
    expect(routeRequest('/logo.png', '')).toEqual({ action: 'next' })
  })
})

describe('localizePath with a fragment', () => {
  it('keeps the fragment on the locale root without an extra slash', () => {
    expect(localizePath('/#services', 'en')).toBe('/en#services')
    expect(localizePath('/#services', 'th')).toBe('/#services')
    expect(localizePath('/pricing', 'en')).toBe('/en/pricing')
  })
})
