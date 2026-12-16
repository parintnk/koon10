import { RichText } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import type { Media } from '@/payload-types'
import type { Locale } from '@/i18n/config'
import { localizePath } from '@/i18n/routing'
import { Img } from '@/components/home/Img'

// ponytail: functional article layout; Plan 3 restyles it after the prototype review.

export const decodeSlug = (s: string) => {
  try {
    return decodeURIComponent(s)
  } catch {
    return s
  }
}

export const formatDate = (iso: string, locale: Locale) =>
  new Date(iso).toLocaleDateString(locale === 'th' ? 'th-TH' : 'en-GB', { timeZone: 'Asia/Bangkok', dateStyle: 'long' })

export function Breadcrumbs({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav aria-label="breadcrumb" className="mb-4 text-sm text-muted">
      {items.map((c, i) => (
        <span key={c.name}>
          {i > 0 && <span aria-hidden="true"> › </span>}
          {c.href ? <a href={c.href} className="text-muted hover:text-ink">{c.name}</a> : <span aria-current="page">{c.name}</span>}
        </span>
      ))}
    </nav>
  )
}

export function Cover({ media, preload, sizes = '(max-width: 900px) 92vw, 880px' }: { media?: Media | number | null; preload?: boolean; sizes?: string }) {
  if (!media || typeof media !== 'object' || !media.url || !media.width || !media.height) return null
  return (
    <Img src={media.url} alt={media.alt} width={media.width} height={media.height} sizes={sizes} preload={preload}
      fetchPriority={preload ? 'high' : undefined} loading={preload ? 'eager' : undefined} className="my-6 h-auto w-full rounded-2xl" />
  )
}

export function PostBody({ data }: { data?: unknown }) {
  if (!data) return null
  return (
    <div className="prose-k10 text-[17px] leading-[1.8] [&_a]:text-ink [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-line [&_blockquote]:pl-4 [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-[26px] [&_h2]:font-extrabold [&_h2]:leading-snug [&_h3]:mt-8 [&_h3]:mb-2 [&_h3]:text-[21px] [&_h3]:font-bold [&_h4]:mt-6 [&_h4]:font-bold [&_li]:my-1 [&_ol]:my-4 [&_ol]:pl-6 [&_p]:my-4 [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-6">
      <RichText data={data as SerializedEditorState} />
    </div>
  )
}

export function Faq({ title, items }: { title: string; items: { question: string; answer: string }[] }) {
  if (!items.length) return null
  return (
    <section className="mt-12">
      <h2 className="mb-4 text-[26px] font-extrabold">{title}</h2>
      {items.map((f) => (
        <details key={f.question} className="border-b border-line py-3">
          <summary className="cursor-pointer font-bold">{f.question}</summary>
          <p className="mt-2 text-muted">{f.answer}</p>
        </details>
      ))}
    </section>
  )
}

export function Cta({ locale, title, button }: { locale: Locale; title: string; button: string }) {
  return (
    <aside className="mt-14 rounded-3xl bg-navy p-8 text-white">
      <p className="mb-4 text-[22px] font-extrabold leading-snug">{title}</p>
      <a href={localizePath('/', locale) + '#audit'} className="btn bg-green">{button} →</a>
    </aside>
  )
}
