import type { Metadata } from 'next'
import { getDictionary } from '@/i18n/dictionaries'
import type { Locale } from '@/i18n/config'
import { localizePath } from '@/i18n/routing'
import { listPosts } from '@/lib/cms'
import { buildMetadata } from '@/seo/metadata'
import { JsonLd } from '@/seo/JsonLd'
import { breadcrumbJsonLd } from '@/seo/jsonld'
import { Breadcrumbs, formatDate } from '@/components/content/content'

// rendered on request from cached CMS data (the Docker build has no database)
export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const { blog } = await getDictionary(locale)
  return buildMetadata({ locale, path: '/blog', title: blog.metaTitle, description: blog.intro })
}

export default async function BlogIndex({ params }: Props) {
  const { locale } = await params
  const [{ blog }, posts] = await Promise.all([getDictionary(locale), listPosts(locale)])
  const home = localizePath('/', locale)
  return (
    <main className="mx-auto max-w-[880px] px-5 pt-12 pb-20">
      <Breadcrumbs items={[{ name: blog.home, href: home }, { name: blog.title }]} />
      <h1 className="mb-3 text-[40px] font-extrabold leading-tight">{blog.title}</h1>
      <p className="mb-10 text-[18px] text-muted">{blog.intro}</p>
      {posts.length ? (
        <ul className="m-0 grid list-none gap-6 p-0">
          {posts.map((p) => {
            const href = localizePath(`/blog/${encodeURIComponent(p.slug)}`, locale)
            return (
              <li key={p.id} className="rounded-2xl border border-line p-6">
                <p className="mb-1 text-sm text-muted">{formatDate(p.publishedAt, locale)}</p>
                <h2 className="mb-2 text-[22px] font-extrabold leading-snug"><a href={href} className="text-ink no-underline hover:underline">{p.title}</a></h2>
                <p className="mb-3 text-muted">{p.excerpt}</p>
                <a href={href} className="font-bold text-ink" aria-hidden="true" tabIndex={-1}>{blog.readMore} →</a>
              </li>
            )
          })}
        </ul>
      ) : <p>{blog.empty}</p>}
      <JsonLd data={breadcrumbJsonLd(locale, [{ name: blog.home, path: '/' }, { name: blog.title, path: '/blog' }])} />
    </main>
  )
}
