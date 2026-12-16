import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getDictionary } from '@/i18n/dictionaries'
import type { Locale } from '@/i18n/config'
import { localizePath } from '@/i18n/routing'
import { getPost, postPaths } from '@/lib/cms'
import { buildMetadata } from '@/seo/metadata'
import { JsonLd } from '@/seo/JsonLd'
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd } from '@/seo/jsonld'
import { Breadcrumbs, Cover, Cta, Faq, PostBody, decodeSlug, formatDate } from '@/components/content/content'

// rendered on request from cached CMS data (the Docker build has no database)
export const dynamicParams = true
export function generateStaticParams() {
  return []
}

type Props = { params: Promise<{ locale: Locale; slug: string }> }

async function load(params: Props['params']) {
  const { locale, slug } = await params
  const post = await getPost(locale, decodeSlug(slug))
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
    <main className="mx-auto max-w-[760px] px-5 pt-12 pb-20">
      <Breadcrumbs items={[{ name: blog.home, href: localizePath('/', locale) }, { name: blog.title, href: localizePath('/blog', locale) }, { name: post.title }]} />
      <article>
        <h1 className="mb-3 text-[38px] font-extrabold leading-tight">{post.title}</h1>
        <p className="text-sm text-muted">
          {blog.by} {post.author || blog.defaultAuthor} · {blog.published} {formatDate(post.publishedAt, locale)}
          {post.updatedAt.slice(0, 10) > post.publishedAt.slice(0, 10) && <> · {blog.updated} {formatDate(post.updatedAt, locale)}</>}
        </p>
        <Cover media={post.cover} preload />
        <p className="my-6 text-[19px] font-semibold leading-relaxed">{post.excerpt}</p>
        <PostBody data={post.body} />
        <Faq title={blog.faqTitle} items={faq} />
      </article>
      <Cta locale={locale} title={blog.ctaTitle} button={blog.ctaButton} />
      <JsonLd data={articleJsonLd({ post, locale, path })} />
      <JsonLd data={breadcrumbJsonLd(locale, [{ name: blog.home, path: '/' }, { name: blog.title, path: '/blog' }, { name: post.title, path: path.replace(/^\/en/, '') }])} />
      {faq.length > 0 && <JsonLd data={faqJsonLd(faq.map((f) => ({ q: f.question, a: f.answer })))} />}
    </main>
  )
}
