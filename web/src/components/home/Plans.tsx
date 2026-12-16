import type { Dictionary } from '@/i18n/dictionaries'
import { trustedHtml } from '@/lib/trustedHtml'

export function Plans({ t, audit }: { t: Dictionary['plans']; audit: string }) {
  return (
    <section id="plans">
      <div className="wrap">
        <div className="sec-head">
          <div><h2>{t.h2}</h2></div>
          <p>{t.lead}</p>
        </div>
        <div className="plans">
          {t.items.map((p) => {
            const pop = 'badge' in p
            return (
              <div key={p.h3} className={pop ? 'plan pop' : 'plan'}>
                {pop ? <em className="badge">{p.badge}</em> : null}
                <h3>{p.h3}</h3>
                <div className="fit"><small>{t.fitLabel}</small>{p.fit}</div>
                <div className="when">{p.when.map((w) => <span key={w}>{w}</span>)}</div>
                <ul>{p.li.map((x) => <li key={x}>{x}</li>)}</ul>
                <a href={audit} className={pop ? 'btn' : 'btn btn-ghost'}>{t.quote} <span>→</span></a>
              </div>
            )
          })}
        </div>
        <p className="plans-note" {...trustedHtml(t.note)} />
      </div>
    </section>
  )
}
