import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload, type Payload } from 'payload'
import type { CaseStudy, Post } from '@/payload-types'
import type { Locale } from '@/i18n/config'

// Each query has an uncached `_name(payload, …)` (tested directly) and a cached `name(…)` for pages,
// tagged so the collection hooks can expire it (revalidateHooks).

export type PostCard = Pick<Post, 'id' | 'title' | 'slug' | 'excerpt' | 'publishedAt' | 'updatedAt' | 'cover'>
export type LocalePaths = { th?: string; en?: string }

const prefix = (locale: Locale) => (locale === 'en' ? '/en' : '')
const enc = encodeURIComponent
const published = { _status: { equals: 'published' } } as const

export async function _listPosts(payload: Payload, locale: Locale): Promise<PostCard[]> {
  const { docs } = await payload.find({
    collection: 'posts',
    locale,
    fallbackLocale: false,
    where: { and: [published, { title: { exists: true } }, { slug: { exists: true } }] },
    sort: '-publishedAt',
    select: { title: true, slug: true, excerpt: true, publishedAt: true, updatedAt: true, cover: true },
    depth: 1,
    pagination: false,
  })
  return docs as PostCard[]
}

export async function _getPost(payload: Payload, locale: Locale, slug: string): Promise<Post | null> {
  const { docs } = await payload.find({
    collection: 'posts',
    locale,
    fallbackLocale: false,
    where: { and: [published, { slug: { equals: slug } }, { title: { exists: true } }] },
    depth: 1,
    limit: 1,
  })
  return docs[0] ?? null
}

type Loc = Record<string, string | null | undefined> | null | undefined

export async function _postPaths(payload: Payload, id: number | string): Promise<LocalePaths> {
  const doc = await payload.findByID({ collection: 'posts', id, locale: 'all', depth: 0, select: { title: true, slug: true } })
  const title = doc.title as unknown as Loc, slug = doc.slug as unknown as Loc
  const out: LocalePaths = {}
  for (const l of ['th', 'en'] as const) if (title?.[l] && slug?.[l]) out[l] = `${prefix(l)}/blog/${enc(slug[l]!)}`
  return out
}

const realCaseStudies = { isPlaceholder: { not_equals: true } } as const

export async function _listCaseStudies(payload: Payload, locale: Locale): Promise<CaseStudy[]> {
  const { docs } = await payload.find({
    collection: 'case-studies',
    locale,
    fallbackLocale: false,
    where: { and: [realCaseStudies, { title: { exists: true } }] },
    sort: '-createdAt',
    depth: 1,
    pagination: false,
  })
  return docs
}

export async function _getCaseStudy(payload: Payload, locale: Locale, slug: string): Promise<CaseStudy | null> {
  const { docs } = await payload.find({
    collection: 'case-studies',
    locale,
    fallbackLocale: false,
    where: { and: [realCaseStudies, { slug: { equals: slug } }, { title: { exists: true } }] },
    depth: 1,
    limit: 1,
  })
  return docs[0] ?? null
}

export async function _caseStudyPaths(payload: Payload, slug: string): Promise<LocalePaths> {
  const out: LocalePaths = {}
  for (const l of ['th', 'en'] as const) if (await _getCaseStudy(payload, l, slug)) out[l] = `${prefix(l)}/work/${enc(slug)}`
  return out
}

export async function _sitemapContent(payload: Payload): Promise<(LocalePaths & { lastModified: string })[]> {
  const [posts, cases] = await Promise.all([
    payload.find({ collection: 'posts', locale: 'all', where: published, depth: 0, pagination: false, select: { title: true, slug: true, updatedAt: true } }),
    payload.find({ collection: 'case-studies', locale: 'all', where: realCaseStudies, depth: 0, pagination: false, select: { title: true, slug: true, updatedAt: true } }),
  ])
  const items: (LocalePaths & { lastModified: string })[] = []
  for (const p of posts.docs) {
    const title = p.title as unknown as Loc, slug = p.slug as unknown as Loc
    const paths: LocalePaths = {}
    for (const l of ['th', 'en'] as const) if (title?.[l] && slug?.[l]) paths[l] = `${prefix(l)}/blog/${enc(slug[l]!)}`
    if (paths.th || paths.en) items.push({ ...paths, lastModified: p.updatedAt })
  }
  for (const c of cases.docs) {
    const title = c.title as unknown as Loc
    const paths: LocalePaths = {}
    for (const l of ['th', 'en'] as const) if (title?.[l]) paths[l] = `${prefix(l)}/work/${enc(c.slug)}`
    if (paths.th || paths.en) items.push({ ...paths, lastModified: c.updatedAt })
  }
  return items
}

const db = () => getPayload({ config })
const cached = <A extends unknown[], R>(name: string, tags: string[], fn: (p: Payload, ...a: A) => Promise<R>) =>
  (...a: A) => unstable_cache(async () => fn(await db(), ...a), [name, ...a.map(String)], { tags })()

export const listPosts = cached('listPosts', ['posts'], _listPosts)
export const getPost = cached('getPost', ['posts'], _getPost)
export const postPaths = cached('postPaths', ['posts'], _postPaths)
export const listCaseStudies = cached('listCaseStudies', ['case-studies'], _listCaseStudies)
export const getCaseStudy = cached('getCaseStudy', ['case-studies'], _getCaseStudy)
export const caseStudyPaths = cached('caseStudyPaths', ['case-studies'], _caseStudyPaths)
export const sitemapContent = cached('sitemapContent', ['posts', 'case-studies'], _sitemapContent)
