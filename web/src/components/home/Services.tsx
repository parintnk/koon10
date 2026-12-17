import { Img as Image } from './Img'
import type { Dictionary } from '@/i18n/dictionaries'
import { img, type ImgKey } from './images'
import { ServiceTabs } from './ServiceTabs'
import { MobileServiceCards } from './MobileServiceCards'
import type { Locale } from '@/i18n/config'
import { localizePath } from '@/i18n/routing'

export function Services({ t, locale }: { t: Dictionary['services']; locale: Locale }) {
  return (
    <section id="services">
      {/* no JS = tabs can't open: show every service body (no CLS for JS users, unlike a JS-added class) */}
      <noscript><style>{'.svc-body{grid-template-rows:1fr!important}'}</style></noscript>
      <div className="wrap">
        <div className="sec-head">
          <div><h2>{t.h2}</h2></div>
          <p>{t.lead}</p>
        </div>
        <div className="svc-pin"><div className="svc-stick">
          <div className="svcs paused" data-tabs>
            <div className="svc-list">
              {t.items.map((s, i) => (
                <div key={s.t} className={i === 0 ? 'svc-item on' : 'svc-item'}>
                  <i className="bar"></i>
                  <button className="svc-tab" aria-expanded={i === 0}>
                    <span className="n">{String(i + 1).padStart(2, '0')}</span><span className="t">{s.t}</span>
                    {'isNew' in s && s.isNew ? <>{' '}<span className="tag">NEW</span></> : null}
                    <span className="ar" aria-hidden="true">↗</span>
                  </button>
                  <div className="svc-body"><div>
                    <Image className="svc-mimg" src={img[s.img as ImgKey]} alt="" width={1600} height={1200} sizes="(max-width: 900px) 90vw, 1px" />
                    <p>{s.d}</p>
                    <ul>{s.li.map((x) => <li key={x}>{x}</li>)}</ul>
                    <a href={s.link[0].startsWith('/') ? localizePath(s.link[0], locale) : s.link[0]} className="link">{s.link[1]}</a>
                  </div></div>
                </div>
              ))}
            </div>
            <div className="svc-panel">
              {t.items.map((s, i) => (
                <Image key={s.t} className={i === 0 ? 'on' : ''} src={img[s.img as ImgKey]} alt={s.alt} width={1600} height={1200} sizes="(max-width: 900px) 1px, 600px" />
              ))}
            </div>
          </div>
        </div></div>
        <ServiceTabs />
        <MobileServiceCards />
      </div>
    </section>
  )
}
