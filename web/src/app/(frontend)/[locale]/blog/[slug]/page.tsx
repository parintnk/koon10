import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getDictionary } from '@/i18n/dictionaries'
import type { Locale } from '@/i18n/config'
import { localizePath } from '@/i18n/routing'
import { getPost, postPaths } from '@/lib/cms'
import { buildMetadata } from '@/seo/metadata'
import { JsonLd } from '@/seo/JsonLd'
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd } from '@/seo/jsonld'
import { Cover, Cta, PostBody, validSlug, formatDate } from '@/components/content/content'
import { FaqList, PageHero } from '@/components/page/parts'

// rendered on request from cached CMS data (the Docker build has no database)
export const dynamicParams = true
export function generateStaticParams() {
  return []
}

type Props = { params: Promise<{ locale: Locale; slug: string }> }

async function load(params: Props['params']) {
  const { locale, slug: raw } = await params
  const slug = validSlug(raw)
  if (!slug) notFound()
  const post = await getPost(locale, slug)
  if (!post) notFound()
  return { locale, post, paths: await postPaths(post.id) }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, post, paths } = await load(params)
  const ogImage = typeof post.seo?.ogImage === 'object' ? post.seo.ogImage?.url : typeof post.cover === 'object' ? post.cover?.url : undefined
  return buildMetadata({
    locale, alternates: paths, type: 'article',
    title: post.seo?.metaTitle || `${post.title} | Koon10`,
    description: post.seo?.metaDescription || post.excerpt,
    ...(ogImage ? { image: ogImage } : {}),
  })
}

export default async function PostPage({ params }: Props) {
  const { locale, post, paths } = await load(params)
  const { blog } = await getDictionary(locale)
  const path = paths[locale]!
  const faq = post.faq ?? []
  return (
    <main>
      <article>
        <PageHero crumbs={[{ name: blog.home, href: localizePath('/', locale) }, { name: blog.title, href: localizePath('/blog', locale) }, { name: post.title }]} h1={post.title} intro={post.excerpt}>
          <p className="mt-5 text-sm text-muted">
            {blog.by} {post.author || blog.defaultAuthor} · {blog.published} <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, locale)}</time>
            {post.updatedAt.slice(0, 10) > post.publishedAt.slice(0, 10) && <> · {blog.updated} {formatDate(post.updatedAt, locale)}</>}
          </p>
        </PageHero>
        <div className="mx-auto max-w-[760px] px-5 pt-6">
          <Cover media={post.cover} preload />
          <PostBody data={post.body} />
        </div>
        {faq.length > 0 && <FaqList title={blog.faqTitle} items={faq.map((f) => ({ q: f.question, a: f.answer }))} />}
      </article>
      <Cta locale={locale} title={blog.ctaTitle} button={blog.ctaButton} />
      <JsonLd data={articleJsonLd({ post, locale, path })} />
      <JsonLd data={breadcrumbJsonLd(locale, [{ name: blog.home, path: '/' }, { name: blog.title, path: '/blog' }, { name: post.title, path: path.replace(/^\/en/, '') }])} />
      {faq.length > 0 && <JsonLd data={faqJsonLd(faq.map((f) => ({ q: f.question, a: f.answer })))} />}
    </main>
  )
}
