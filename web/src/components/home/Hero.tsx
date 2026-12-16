import { Img as Image } from './Img'
import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { trustedHtml } from '@/lib/trustedHtml'
import { img, type ImgKey } from './images'
import { AuditForm } from './AuditForm'
import { HeroSlider } from './HeroSlider'

export function Hero({ t, form, locale }: { t: Dictionary["hero"]; form: Dictionary["form"]; locale: Locale }) {
  const n = t.slides.length
  const pos = (j: number) => { let p = j % n; if (p > n / 2) p -= n; return p }
  const first = t.slides[0]
  return (
    <div className="hero" id="audit" style={{ ['--glow' as string]: first.glow }}>
      <div className="wrap">
        <span className="eyebrow">{t.eyebrow}</span>
        <h1 {...trustedHtml(t.h1)} />
        <p className="lead">{t.lead}</p>
        <AuditForm id="site" className="hero-form" locale={locale} t={t.form} form={form} />
        <p className="micro">{t.micro}</p>
      </div>
      <div className="show" aria-roledescription="carousel" aria-label={t.carouselLabel}>
        <div className="stage">
          {t.slides.map((s, j) => (
            <figure key={s.name} className="slide" data-glow={s.glow} data-name={s.name} data-cat={s.cat} data-pos={pos(j)} aria-hidden={pos(j) !== 0}>
              <div className="bar" aria-hidden="true"><i></i><i></i><i></i><span>{s.url}</span></div>
              <Image src={img[s.img as ImgKey]} width={1600} height={900} alt={s.alt} preload={j === 0} fetchPriority={j === 0 ? 'high' : undefined} loading={j === 0 ? 'eager' : undefined} sizes="(max-width: 900px) 86vw, 760px" />
              <div className="chip l"><b className="up">{s.l[0]}</b>{s.l[1]}</div>
              <div className="chip r"><b>{s.r[0]}</b>{s.r[1]}</div>
            </figure>
          ))}
        </div>
        <div className="show-ctrl">
          <button className="prev" aria-label={t.prev}>←</button>
          <p className="cap" aria-live="polite"><b>{first.name}</b><span>{first.cat}</span></p>
          <button className="next" aria-label={t.next}>→</button>
        </div>
        <HeroSlider />
        <div className="dots">
          {t.slides.map((s, j) => <button key={s.name} aria-label={t.dotLabel + (j + 1)} aria-current={j === 0} />)}
        </div>
      </div>
      <div className="wrap">
        <div className="stats">
          {t.stats.map(([b, s]) => <div key={s}><b>{b}</b><span>{s}</span></div>)}
        </div>
      </div>
    </div>
  )
}
