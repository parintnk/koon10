import type { Metadata } from 'next'
import { getDictionary } from '@/i18n/dictionaries'
import type { Locale } from '@/i18n/config'
import { localizePath } from '@/i18n/routing'
import { listPosts } from '@/lib/cms'
import { buildMetadata } from '@/seo/metadata'
import { JsonLd } from '@/seo/JsonLd'
import { breadcrumbJsonLd } from '@/seo/jsonld'
import { Cover, formatDate } from '@/components/content/content'
import { PageHero } from '@/components/page/parts'
import { Icon } from '@/components/page/icons'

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
    <main>
      <PageHero crumbs={[{ name: blog.home, href: home }, { name: blog.title }]} h1={blog.title} intro={blog.intro} kicker={blog.title} />
      <section className="!pt-14">
        <div className="wrap">
          {posts.length ? (
            <ul className="m-0 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((p) => {
                const href = localizePath(`/blog/${encodeURIComponent(p.slug)}`, locale)
                return (
                  <li key={p.id} className="feat flex flex-col overflow-hidden !p-0 [&_img]:my-0 [&_img]:rounded-none">
                    {p.cover && typeof p.cover === 'object' ? <Cover media={p.cover} sizes="(max-width: 640px) 92vw, 400px" /> : (
                      <div className="blog-ph" aria-hidden="true"><Icon name="file" className="h-10 w-10" /></div>
                    )}
                    <div className="flex flex-1 flex-col p-6">
                      <time dateTime={p.publishedAt} className="mb-2 text-sm text-muted">{formatDate(p.publishedAt, locale)}</time>
                      <h2 className="mb-2 !text-[22px] !leading-snug"><a href={href} className="text-navy no-underline hover:underline">{p.title}</a></h2>
                      <p className="mb-4 flex-1 text-muted">{p.excerpt}</p>
                      <a href={href} className="font-bold text-navy" aria-hidden="true" tabIndex={-1}>{blog.readMore} →</a>
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : <p>{blog.empty}</p>}
        </div>
      </section>
      <JsonLd data={breadcrumbJsonLd(locale, [{ name: blog.home, path: '/' }, { name: blog.title, path: '/blog' }])} />
    </main>
  )
}
