import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { localizePath } from '@/i18n/routing'
import { NavScroll } from './NavScroll'
import { LangSwitch } from './LangSwitch'

export function Header({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const home = localizePath('/', locale)
  const a = (path: string) => localizePath(path, locale) // locale-neutral paths and '/#anchors' from the dictionary
  const { nav } = dict
  return (
    <header>
      <input type="checkbox" id="menu" hidden />
      <div className="wrap nav">
        <a href={home} className="logo">Koon<span>10</span></a>
        <ul>
          {nav.links.map((l) => (
            <li key={l.href}><a href={a(l.href)} className={'dot' in l && l.dot ? 'dot' : undefined}>{l.label}</a></li>
          ))}
        </ul>
        <LangSwitch locale={locale} label={nav.switchLang} ariaLabel={nav.switchLangLabel} />
        <a href={a('/#audit')} className="btn">{nav.cta} <span>→</span></a>
        <label htmlFor="menu" className="menu-btn" aria-label={nav.openMenu}><span></span></label>
      </div>
      <label htmlFor="menu" className="mm-backdrop" aria-hidden="true"></label>
      <nav className="mobile-menu" aria-label="Mobile">
        {nav.mobile.map((m) => (
          <a key={m.href} href={a(m.href)}><b>{m.b}{'isNew' in m && m.isNew ? <>{' '}<i>NEW</i></> : null}</b><small>{m.small}</small></a>
        ))}
        <a href={a('/#audit')} className="btn">{nav.cta} <span>→</span></a>
        <p className="mm-foot">{nav.mobileFoot}</p>
      </nav>
      <NavScroll />
    </header>
  )
}
