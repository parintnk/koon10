import { beforeAll, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'
import { getTestPayload, resetCollections } from './setup'
import { _getCaseStudy, _getPost, _listCaseStudies, _listPosts, _postPaths, _sitemapContent } from '@/lib/cms'

let payload: Payload
const ctx = { disableRevalidate: true }
const ids: Record<string, number | string> = {}

async function post(key: string, th: { title: string; slug: string } | null, en: { title: string; slug: string } | null, status: 'published' | 'draft', publishedAt: string) {
  const base = { excerpt: 'x', publishedAt, _status: status } as const
  const doc = await payload.create({ collection: 'posts', locale: 'th', context: ctx, data: { ...(th ?? { title: 'tmp', slug: `tmp-${key}` }), ...base } })
  if (en) await payload.update({ collection: 'posts', id: doc.id, locale: 'en', context: ctx, data: { ...en, excerpt: 'x', _status: status } })
  ids[key] = doc.id
}

beforeAll(async () => {
  payload = await getTestPayload()
  await resetCollections(payload, ['posts', 'case-studies'])
  await post('A', { title: 'A th', slug: 'a-th' }, { title: 'A en', slug: 'a-en' }, 'published', '2026-12-10T00:00:00Z')
  await post('B', { title: 'B th', slug: 'b-th' }, null, 'published', '2026-12-12T00:00:00Z')
  await post('C', { title: 'C th', slug: 'c-th' }, { title: 'C en', slug: 'c-en' }, 'draft', '2026-12-14T00:00:00Z')
  await payload.create({ collection: 'case-studies', locale: 'th', context: ctx, data: { title: 'งานจริง', client: 'Real Co', slug: 'real', isPlaceholder: false } })
  await payload.create({ collection: 'case-studies', locale: 'th', context: ctx, data: { title: 'ตัวอย่าง', client: 'Demo Co', slug: 'demo', isPlaceholder: true } })
})

describe('posts', () => {
  it('lists only published posts with a title in that locale, newest first', async () => {
    expect((await _listPosts(payload, 'th')).map((p) => p.slug)).toEqual(['b-th', 'a-th'])
    expect((await _listPosts(payload, 'en')).map((p) => p.slug)).toEqual(['a-en']) // Review Focus 4
  })
  it('getPost finds by locale slug and hides drafts and missing locales', async () => {
    expect((await _getPost(payload, 'en', 'a-en'))?.title).toBe('A en')
    expect(await _getPost(payload, 'en', 'a-th')).toBeNull()
    expect(await _getPost(payload, 'th', 'c-th')).toBeNull()
  })
  it('postPaths pairs per-locale slugs and omits a missing locale', async () => {
    expect(await _postPaths(payload, ids.A)).toEqual({ th: '/blog/a-th', en: '/en/blog/a-en' })
    expect(await _postPaths(payload, ids.B)).toEqual({ th: '/blog/b-th' })
  })
  it('percent-encodes Thai slugs in paths', async () => {
    await post('T', { title: 'ทดสอบ', slug: 'ทดสอบ-seo' }, null, 'published', '2026-12-01T00:00:00Z')
    expect(await _postPaths(payload, ids.T)).toEqual({ th: '/blog/' + encodeURIComponent('ทดสอบ-seo') })
    expect((await _getPost(payload, 'th', 'ทดสอบ-seo'))?.title).toBe('ทดสอบ')
  })
  it('same slug allowed across locales, rejected twice in one locale', async () => {
    await post('D', { title: 'D th', slug: 'shared' }, { title: 'D en', slug: 'shared' }, 'published', '2026-12-02T00:00:00Z')
    await expect(post('E', { title: 'E th', slug: 'shared' }, null, 'published', '2026-12-03T00:00:00Z')).rejects.toThrow()
  })
  it('slug rejects spaces and uppercase', async () => {
    await expect(post('F', { title: 'F', slug: 'SEO Guide' }, null, 'published', '2026-12-03T00:00:00Z')).rejects.toThrow()
  })
})

describe('case studies', () => {
  it('placeholder case studies are hidden', async () => {
    expect((await _listCaseStudies(payload, 'th')).map((c) => c.slug)).toEqual(['real'])
    expect(await _getCaseStudy(payload, 'th', 'demo')).toBeNull()
    expect((await _getCaseStudy(payload, 'th', 'real'))?.client).toBe('Real Co')
    expect(await _getCaseStudy(payload, 'en', 'real')).toBeNull()
  })
})

describe('sitemap content', () => {
  it('has published posts and real case studies with their locale paths', async () => {
    const items = await _sitemapContent(payload)
    expect(items).toContainEqual(expect.objectContaining({ th: '/blog/a-th', en: '/en/blog/a-en' }))
    expect(items).toContainEqual(expect.objectContaining({ th: '/work/real' }))
    expect(items.some((i) => i.th === '/blog/c-th' || i.th === '/work/demo')).toBe(false)
    expect(items.every((i) => !Number.isNaN(Date.parse(i.lastModified)))).toBe(true)
  })
})
