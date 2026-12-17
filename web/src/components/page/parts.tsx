import type { ReactNode } from 'react'
import type { StaticImageData } from 'next/image'
import { Img } from '@/components/home/Img'
import { Icon, type IconName } from './icons'

export type Crumb = { name: string; href?: string }

/**
 * Inner-page hero: visible breadcrumbs, the page's only h1, an optional lead paragraph (the AEO answer).
 * With `image` it becomes two columns; the soft green/navy aura echoes the homepage hero.
 */
export function PageHero({ crumbs, h1, intro, kicker, image, children }: {
  crumbs: Crumb[]; h1: string; intro?: string; kicker?: string
  image?: { src: StaticImageData; alt: string }; children?: ReactNode
}) {
  return (
    <section className="page-hero relative overflow-hidden pt-[120px] pb-16 max-[900px]:pt-[96px] max-[900px]:pb-10">
      <div className={`wrap relative ${image ? 'grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]' : ''}`}>
        <div>
          <nav aria-label="breadcrumb" className="mb-5 text-sm text-muted">
            {crumbs.map((c, i) => (
              <span key={c.name}>
                {i > 0 && <span aria-hidden="true"> › </span>}
                {c.href ? <a href={c.href} className="text-muted no-underline hover:text-ink">{c.name}</a> : <span aria-current="page">{c.name}</span>}
              </span>
            ))}
          </nav>
          {kicker && <span className="kicker">{kicker}</span>}
          <h1 className="mx-0 max-w-[900px] text-[clamp(32px,5vw,56px)] font-extrabold leading-[1.15] tracking-[-0.02em] text-navy">{h1}</h1>
          {intro && <p className="page-answer mt-5 max-w-[760px] text-[19px] leading-[1.7] text-ink">{intro}</p>}
          {children}
        </div>
        {image && (
          <div className="page-hero-img">
            <Img src={image.src} alt={image.alt} sizes="(max-width: 1024px) 92vw, 560px" preload fetchPriority="high" className="block h-auto w-full" />
          </div>
        )}
      </div>
    </section>
  )
}

/** Proof strip under a hero: same look as the homepage hero stats. */
export function Stats({ items }: { items: { b: string; s: string }[] }) {
  return (
    <div className="wrap relative -mt-6 mb-4">
      <div className="stats !mt-0 !max-w-none shadow-[0_18px_40px_-28px_rgba(11,31,58,.35)]">
        {items.map((x) => <div key={x.s}><b>{x.b}</b><span>{x.s}</span></div>)}
      </div>
    </div>
  )
}

const CARD_ICONS: IconName[] = ['target', 'layers', 'chart', 'spark', 'shield', 'users']

/** Content blocks as icon cards (each title an h2 so the outline stays the same as before). */
export function FeatureGrid({ items, icons = CARD_ICONS }: { items: { h2: string; p: string; li?: string[] }[]; icons?: IconName[] }) {
  return (
    <section className="!py-20 max-[900px]:!py-12">
      <div className="wrap grid gap-6 md:grid-cols-2">
        {items.map((s, i) => (
          <article key={s.h2} className={`feat ${s.li ? 'md:row-span-2' : ''}`}>
            <span className="feat-icon"><Icon name={icons[i % icons.length]} /></span>
            <h2>{s.h2}</h2>
            <p>{s.p}</p>
            {s.li && (
              <ul className="feat-list">
                {s.li.map((x) => <li key={x}><Icon name="check" className="h-4 w-4" />{x}</li>)}
              </ul>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}

/** Navy conversion band: pitch + ticks on the left, the form card on the right. */
export function LeadBand({ h2, p, ticks, children }: { h2: string; p: string; ticks: string[]; children: ReactNode }) {
  return (
    <section id="lead" className="!pt-8">
      <div className="wrap">
        <div className="lead-band">
          <div className="lead-band-copy">
            <h2>{h2}</h2>
            <p>{p}</p>
            <ul>{ticks.map((x) => <li key={x}><Icon name="check" className="h-4 w-4" />{x}</li>)}</ul>
          </div>
          <div className="lead-band-form">{children}</div>
        </div>
      </div>
    </section>
  )
}

/** With a lead: the homepage two-column section head. Without: heading left, text right (like the FAQ). */
export function Section({ h2, lead, id, children }: { h2: string; lead?: string; id?: string; children?: ReactNode }) {
  if (lead)
    return (
      <section id={id}>
        <div className="wrap">
          <div className="sec-head">
            <div><h2>{h2}</h2></div>
            <p>{lead}</p>
          </div>
          {children}
        </div>
      </section>
    )
  return (
    <section id={id} className="!py-16 max-[900px]:!py-10 [&+&]:border-t [&+&]:border-line">
      <div className="wrap grid gap-14 md:grid-cols-[1fr_1.6fr] max-[900px]:gap-4">
        <h2 className="!text-[clamp(26px,3vw,36px)]">{h2}</h2>
        <div className="text-[18px] leading-[1.75] text-ink">{children}</div>
      </div>
    </section>
  )
}

export function Steps({ items }: { items: { h3: string; p: string }[] }) {
  return (
    <ol className="grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((s, i) => (
        <li key={s.h3} className="step-card">
          <span className="step-num">{String(i + 1).padStart(2, '0')}</span>
          <h3 className="mb-2 text-[19px] font-bold text-navy">{s.h3}</h3>
          <p className="m-0 text-muted">{s.p}</p>
        </li>
      ))}
    </ol>
  )
}

/** Same look as the homepage FAQ: native <details>, no JS. */
export function FaqList({ title, items }: { title: string; items: { q: string; a: string }[] }) {
  if (!items.length) return null
  return (
    <section id="faq">
      <div className="wrap faq">
        <h2>{title}</h2>
        <div>{items.map((f, i) => <details key={f.q} open={i === 0}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
      </div>
    </section>
  )
}
