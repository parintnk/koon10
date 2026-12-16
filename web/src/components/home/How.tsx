import type { CSSProperties } from 'react'
import type { Dictionary } from '@/i18n/dictionaries'
import { trustedHtml } from '@/lib/trustedHtml'

const BARS = [30, 42, 55, 68, 90]
type Step = { when: string; b: string; s: string; report?: string; score?: string; roadmap?: string; ticks?: string[]; todo?: string; grow?: string; growLabel?: string }

export function How({ t }: { t: Dictionary['how'] }) {
  const [a, b, c, d] = t.steps as Step[]
  return (
    <section id="how">
      <div className="wrap">
        <div className="sec-head">
          <div><h2>{t.h2}</h2></div>
          <p>{t.lead}</p>
        </div>
        <ol className="steps">
          <li><div className="top"><small>{a.when}</small></div><b>{a.b}</b><span>{a.s}</span>
            <div className="viz" aria-hidden="true"><div className="ring" data-v="62"></div><div {...trustedHtml(`<em>${a.report}</em>${a.score}`)} /></div></li>
          <li><div className="top"><small>{b.when}</small></div><b>{b.b}</b><span>{b.s}</span>
            <div className="viz" aria-hidden="true"><div className="gantt"><em>{b.roadmap}</em><i></i><i></i><i></i><small><span>M1</span><span>M2</span><span>M3</span></small></div></div></li>
          <li><div className="top"><small>{c.when}</small></div><b>{c.b}</b><span>{c.s}</span>
            <div className="viz" aria-hidden="true"><ul className="ticks">{c.ticks!.map((x) => <li key={x}>{x}</li>)}<li className="todo">{c.todo}</li></ul></div></li>
          <li><div className="top"><small>{d.when}</small></div><b>{d.b}</b><span>{d.s}</span>
            <div className="viz" aria-hidden="true"><div className="grow-k"><em>{d.grow}</em>{d.growLabel}</div><div className="bars">{BARS.map((h, i) => <i key={i} style={{ '--h': `${h}%`, '--i': i } as CSSProperties}></i>)}</div></div></li>
        </ol>
      </div>
    </section>
  )
}
