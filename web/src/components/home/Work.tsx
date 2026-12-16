import type { Dictionary } from '@/i18n/dictionaries'

export function Work({ t }: { t: Dictionary['work'] }) {
  // Cards render twice: the second copy (aria-hidden) feeds the CSS marquee loop.
  const cards = [...t.cards.map((c) => ({ c, dup: false })), ...t.cards.map((c) => ({ c, dup: true }))]
  return (
    <section id="work">
      <div className="wrap">
        <div className="sec-head">
          <div><h2>{t.h2}</h2></div>
          <p><a href="#" className="link">{t.all}</a></p>
        </div>
        <p className="rline"><span>{t.rlineLabel}</span><i></i><b>120+</b> {t.rlineSites}<i></i>{t.rlineGrowth} <b>3.1×</b></p>
      <div className="rwall"><div className="rtrack">
        {cards.map(({ c, dup }, i) => (
          <article key={i} className="rcard" aria-hidden={dup || undefined}>
            <div className="rshot"><div className="rsrc">{c.src}</div><div className="rtiles">{c.tiles.map(([k, v]) => <div key={k}><small>{k}</small><b>{v}</b></div>)}</div></div>
            <div className="rmeta"><span className="rtag">{c.tag}</span><a href="#" tabIndex={dup ? -1 : undefined}>{t.see}</a></div>
            <h3>{c.h3}</h3><p>{c.p}</p>
          </article>
        ))}
      </div></div>
      </div>
    </section>
  )
}
