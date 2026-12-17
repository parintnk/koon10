import type { ReactNode } from 'react'

export type Crumb = { name: string; href?: string }

/** Inner-page hero: visible breadcrumbs, the page's only h1, an optional lead paragraph. */
export function PageHero({ crumbs, h1, intro, children }: { crumbs: Crumb[]; h1: string; intro?: string; children?: ReactNode }) {
  return (
    <section className="page-hero bg-soft pt-[120px] pb-14 max-[900px]:pt-[96px] max-[900px]:pb-10">
      <div className="wrap">
        <nav aria-label="breadcrumb" className="mb-5 text-sm text-muted">
          {crumbs.map((c, i) => (
            <span key={c.name}>
              {i > 0 && <span aria-hidden="true"> › </span>}
              {c.href ? <a href={c.href} className="text-muted no-underline hover:text-ink">{c.name}</a> : <span aria-current="page">{c.name}</span>}
            </span>
          ))}
        </nav>
        <h1 className="mx-0 max-w-[900px] text-[clamp(32px,5vw,54px)] font-extrabold leading-[1.15] tracking-[-0.02em] text-navy">{h1}</h1>
        {intro && <p className="page-answer mt-5 max-w-[760px] text-[19px] leading-[1.7] text-ink">{intro}</p>}
        {children}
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
        <li key={s.h3} className="rounded-2xl border border-line bg-white p-6">
          <span className="mb-3 inline-grid h-9 w-9 place-items-center rounded-full bg-green-soft font-extrabold text-green">{i + 1}</span>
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
