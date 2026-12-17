import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { localizePath } from '@/i18n/routing'
import { siteConfig } from '@/site.config'

export function Footer({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const home = localizePath('/', locale)
  const a = (path: string) => localizePath(path, locale) // locale-neutral paths and '/#anchors' from the dictionary
  const f = dict.footer
  const { contacts, socials } = siteConfig
  return (
    <footer>
      <div className="wrap">
        <div className="ftop">
          <div className="fbrand">
            <a href={home} className="logo">Koon<span>10</span></a>
            <p>{f.tagline}</p>
            <a href={a('/#audit')} className="btn">{f.cta}</a>
            <ul className="fcontact">
              <li><span>{f.email}</span><a href={`mailto:${contacts.email}`}>{contacts.email}</a></li>
              <li><span>{f.line}</span><a href={contacts.lineUrl}>{contacts.lineId}</a></li>
            </ul>
          </div>
          <nav className="fgrid" aria-label="Footer">
            {f.cols.map((c) => (
              <div key={c.h}><h4>{c.h}</h4><ul>{c.links.map(([href, label]) => <li key={label}><a href={a(href)}>{label}</a></li>)}</ul></div>
            ))}
          </nav>
        </div>
        <div className="legal">
          <span>{f.copyright}</span>
          <span className="fsocial">{/* ponytail: placeholder socials (no URL yet) render as text, never as dead links */}
            {socials.map((s) => (s.url.startsWith('http') ? <a key={s.label} href={s.url} aria-label={s.label}>{s.label}</a> : <span key={s.label}>{s.label}</span>))}</span>
          <span><a href={a('/privacy')}>{f.privacy}</a></span>
        </div>
      </div>
      <div className="fword" aria-hidden="true">Koon<span>10</span></div>
    </footer>
  )
}
