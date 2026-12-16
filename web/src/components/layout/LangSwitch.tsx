'use client'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import type { Locale } from '@/i18n/config'
import { localizePath } from '@/i18n/routing'

// CMS documents have per-locale slugs (and may not exist in the other locale): their equivalent page
// comes from the page's own <link rel="alternate" hreflang>; without one, fall back to the section index.
const CMS_SECTION = /^\/(blog|work)\/[^/]+/

export function LangSwitch({ locale, label, ariaLabel }: { locale: Locale; label: string; ariaLabel: string }) {
  const path = usePathname() ?? '/'
  const bare = path.replace(/^\/en(?=\/|$)/, '') || '/'
  const other: Locale = locale === 'th' ? 'en' : 'th'
  const section = bare.match(CMS_SECTION)
  // ponytail: /work has no index until Plan 3, so a case study falls back to the homepage
  const fallback = section ? (section[1] === 'blog' ? '/blog' : '/') : bare
  const [href, setHref] = useState(localizePath(fallback, other))

  useEffect(() => {
    const alt = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${other}"]`)
    if (alt) setHref(new URL(alt.href).pathname)
  }, [other, path])

  return <a href={href} hrefLang={other} lang={other} aria-label={ariaLabel} className="mr-5 text-[15px] font-semibold text-muted no-underline hover:text-ink">{label}</a>
}
