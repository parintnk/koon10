'use client'
import { usePathname } from 'next/navigation'
import type { Locale } from '@/i18n/config'
import { localizePath } from '@/i18n/routing'

export function LangSwitch({ locale, label, ariaLabel }: { locale: Locale; label: string; ariaLabel: string }) {
  const path = usePathname() ?? '/'
  const bare = path.replace(/^\/en(?=\/|$)/, '') || '/'
  const other: Locale = locale === 'th' ? 'en' : 'th'
  return <a href={localizePath(bare, other)} hrefLang={other} lang={other} aria-label={ariaLabel} className="mr-5 text-[15px] font-semibold text-muted no-underline hover:text-ink">{label}</a>
}
