'use client'
import { useEffect, useId, useState } from 'react'
import { track } from '@/lib/analytics'
import { localizePath } from '@/i18n/routing'
import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { LeadForm } from '@/components/leads/LeadForm'

/** Step 1 (URL) opens step 2 (contact details). Without JS, step 1 goes to /contact?website=… (Plan 3 page). */
export function AuditForm({ id, className, locale, t, form }: {
  id: string
  className: string
  locale: Locale
  t: Dictionary['hero']['form']
  form: Dictionary['form']
}) {
  const [website, setWebsite] = useState<string | null>(null)
  const titleId = useId()
  const close = () => setWebsite(null)

  useEffect(() => {
    if (website === null) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [website])

  return (
    <>
      <form
        className={className}
        action={localizePath('/contact', locale)}
        method="get"
        onSubmit={(e) => {
          e.preventDefault()
          track('audit_url_submit', { locale })
          setWebsite(String(new FormData(e.currentTarget).get('website') ?? ''))
        }}
      >
        <label htmlFor={id} hidden>{t.label}</label>
        <input id={id} name="website" type="text" inputMode="url" autoComplete="url" placeholder={t.placeholder} required />
        <button className="btn" type="submit">{t.submit}</button>
      </form>
      {website !== null && (
        <>
          <button type="button" className="lead-backdrop" aria-label={form.close} tabIndex={-1} onClick={close} />
          <div className="lead-step2" role="dialog" aria-modal="false" aria-labelledby={titleId}>
            <button type="button" className="lead-close" aria-label={form.close} onClick={close}>×</button>
            <p className="lead-title" id={titleId}>{form.dialogTitle}</p>
            <p className="lead-intro">{form.dialogIntro}</p>
            <LeadForm variant="audit" locale={locale} t={form} defaults={{ website }} autoFocus />
          </div>
        </>
      )}
    </>
  )
}
