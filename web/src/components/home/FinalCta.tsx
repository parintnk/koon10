import { Img as Image } from './Img'
import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { img } from './images'
import { AuditForm } from './AuditForm'

export function FinalCta({ t, form, lead, locale }: { t: Dictionary["final"]; form: Dictionary["hero"]["form"]; lead: Dictionary["form"]; locale: Locale }) {
  return (
    <div className="wrap">
      <div className="final">
        <div className="final-copy">
          <span className="kicker">{t.kicker}</span>
          <h2>{t.h2}</h2>
          <p>{t.p}</p>
          <AuditForm id="site2" className="hero-form final-form" locale={locale} t={form} form={lead} />
          <ul className="final-ticks">{t.ticks.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
        <Image className="final-img" src={img.final} alt={t.alt} width={1600} height={1200} sizes="(max-width: 900px) 90vw, 560px" />
      </div>
    </div>
  )
}
