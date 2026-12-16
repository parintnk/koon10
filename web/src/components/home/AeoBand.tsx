import type { Dictionary } from '@/i18n/dictionaries'
import { trustedHtml } from '@/lib/trustedHtml'
import { ChatToggle } from './ChatToggle'

export function AeoBand({ t, audit }: { t: Dictionary['aeo']; audit: string }) {
  return (
    <div className="wrap" id="aeo">
      <div className="band aeo">
        <div className="aeo-copy">
          <span className="kicker" style={{ color: '#9FB3CC' }}>{t.kicker}</span>
          <h2 {...trustedHtml(t.h2)} />
          <p>{t.p}</p>
          <ul className="shift">
            {t.shift.map(([small, b, span], i) => <li key={small} className={i === 1 ? 'now' : undefined}><small>{small}</small><b>{b}</b><span>{span}</span></li>)}
          </ul>
          <a href={audit} className="btn">{t.cta} <span>→</span></a>
        </div>
        <div className="aeo-demo">
          <div className="seg" role="group" aria-label={t.segLabel}>
            <button type="button" data-m="without">{t.without}</button>
            <button type="button" data-m="with" className="on">{t.with}</button>
          </div>
          <div className="chat" data-mode="with">
            <div className="chat-top"><i></i><i></i><i></i><span>{t.assistant}</span></div>
            <div className="chat-body">
              <p className="q">{t.q}</p>
              <div className="slot">
                <div className="typing" aria-hidden="true"><i></i><i></i><i></i></div>
                <div className="a a-with">
                  <p {...trustedHtml(t.aWith)} />
                  <div className="src"><small>{t.srcLabel}</small>{t.srcWith.map((s, i) => <span key={s} className={i === 0 ? 'you' : undefined}>{s}</span>)}</div>
                </div>
                <div className="a a-without">
                  <p {...trustedHtml(t.aWithout)} />
                  <div className="src"><small>{t.srcLabel}</small>{t.srcWithout.map((s) => <span key={s}>{s}</span>)}</div>
                  <p className="miss">{t.miss}</p>
                </div>
              </div>
            </div>
            <div className="chat-input">{t.input}<span>↑</span></div>
          </div>
          <ChatToggle />
        </div>
      </div>
    </div>
  )
}
