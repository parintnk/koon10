import type { Dictionary } from '@/i18n/dictionaries'

export function Faq({ t }: { t: Dictionary['faq'] }) {
  return (
    <section id="faq" style={{ paddingTop: 0 }}>
      <div className="wrap faq">
        <h2>{t.h2}</h2>
        <div>
          {t.items.map((f, i) => <details key={f.q} open={i === 0}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        </div>
      </div>
    </section>
  )
}
