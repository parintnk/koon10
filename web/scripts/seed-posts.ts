// Upserts the launch articles by Thai slug. Idempotent.
// Usage: npm run seed:posts [-- [baseUrl] [--publish]]   (Docker: NODE_TLS_REJECT_UNAUTHORIZED=0 npm run seed:posts -- https://localhost)
// Default saves drafts (the copy awaits owner review; a live article keeps its published version).
// --publish makes the seeded text live: use it locally, or once the owner has approved the copy.
import 'dotenv/config'
import { readFileSync } from 'node:fs'
import { blocksToLexical, type Block } from '../src/lib/lexical'

type Lang = { title: string; slug: string; excerpt: string; metaTitle: string; metaDescription: string; body: Block[]; faq: { question: string; answer: string }[] }
type Post = { category: string; publishedAt: string; th: Lang; en: Lang }

const args = process.argv.slice(2)
const publish = args.includes('--publish')
const base = args.find((a) => !a.startsWith('--')) ?? 'http://localhost:3000'
const status = publish ? 'published' : 'draft'
const q = publish ? '' : '&draft=true' // a draft save must not unpublish the live version
const posts: Post[] = JSON.parse(readFileSync(new URL('./seed-posts.json', import.meta.url), 'utf8'))

async function call(method: string, path: string, cookie: string, data?: object) {
  const res = await fetch(base + path, { method, headers: { 'content-type': 'application/json', cookie }, body: data && JSON.stringify(data) })
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`)
  return res.json()
}

const login = await fetch(`${base}/api/users/login`, {
  method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ email: process.env.LOCAL_ADMIN_EMAIL, password: process.env.LOCAL_ADMIN_PASSWORD }),
})
if (!login.ok) throw new Error(`login: ${login.status}`)
const cookie = login.headers.get('set-cookie')!.split(';')[0]

const fields = (l: Lang) => ({
  title: l.title, slug: l.slug, excerpt: l.excerpt, body: blocksToLexical(l.body), faq: l.faq,
  seo: { metaTitle: l.metaTitle, metaDescription: l.metaDescription },
})

for (const p of posts) {
  const found = await call('GET', `/api/posts?locale=th&draft=true&where[slug][equals]=${encodeURIComponent(p.th.slug)}`, cookie)
  const data = { ...fields(p.th), category: p.category, publishedAt: p.publishedAt, _status: status }
  const id = found.docs[0]?.id
    ?? (await call('POST', `/api/posts?locale=th${q}`, cookie, data)).doc.id
  if (found.docs[0]) await call('PATCH', `/api/posts/${id}?locale=th${q}`, cookie, data)
  await call('PATCH', `/api/posts/${id}?locale=en${q}`, cookie, { ...fields(p.en), _status: status })
  console.log(`${found.docs[0] ? 'updated' : 'created'} ${p.th.slug} / ${p.en.slug} (#${id}) as ${status}`)
}
