'use client'
import { useActionState, useEffect, useRef, useState } from 'react'
import { submitLead, submitLeadNoJs, type LeadState } from '@/app/(frontend)/actions/submitLead'
import { track } from '@/lib/analytics'
import { localizePath } from '@/i18n/routing'
import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { readUtm } from './UtmCapture'

type T = Dictionary['form']
// errors come back with what was typed: React resets the form after every action, and the inputs reset to these
type FormState = LeadState & { values?: Record<string, string>; attempt?: number }
const KEEP = ['name', 'email', 'phone', 'lineId', 'website', 'company', 'service', 'message', 'consent']
const SERVICES = ['web-design', 'seo', 'aeo', 'bundle', 'unsure'] as const

export function LeadForm({ variant, locale, t, defaults, autoFocus, renderedAt, submissionId }: {
  variant: 'full' | 'audit'
  locale: Locale
  t: T
  /** Prefill: ?website= from the homepage, or a no-JS draft the server refused (with the page it came from). */
  defaults?: Partial<Record<'name' | 'email' | 'phone' | 'lineId' | 'company' | 'website' | 'service' | 'message' | 'sourcePath', string>>
  autoFocus?: boolean
  /** Server render time, so a post made before hydration (no JS) carries a fill-time start. */
  renderedAt?: number
  /** Per-request pages only (a static page would hand every no-JS visitor the same id). */
  submissionId?: string
}) {
  const [state, formAction, isPending] = useActionState<FormState, FormData>(async (prev, fd) => {
    const values = Object.fromEntries(KEEP.map((k) => [k, String(fd.get(k) ?? '')]))
    fd.set('sentAt', String(Date.now())) // fill time is measured on this clock, which can be minutes off the server's
    try {
      const r = await submitLead(prev, fd)
      return r.status === 'error' ? { ...r, values, attempt: Date.now() } : r
    } catch {
      return { status: 'error', formError: 'server', values, attempt: Date.now() } // dropped connection: keep the answers, allow a retry
    }
  }, { status: 'idle' })
  const v = state.status === 'error' ? state.values ?? {} : {}
  const [hydrated, setHydrated] = useState(false)
  const [ctx, setCtx] = useState({ sourcePath: defaults?.sourcePath ?? '', startedAt: renderedAt ? String(renderedAt) : '', utmSource: '', utmMedium: '', utmCampaign: '' })
  const [sid, setSid] = useState(submissionId ?? '')
  const sending = useRef(false)
  const id = (f: string) => `lead-${variant}-${f}`

  useEffect(() => {
    const utm = readUtm()
    setHydrated(true)
    setSid(crypto.randomUUID())
    // a page form counts from page load (a slow phone may be typed into before JS arrives); the dialog from opening
    const startedAt = renderedAt ? Math.round(Date.now() - performance.now()) : Date.now()
    setCtx({ sourcePath: defaults?.sourcePath ?? location.pathname, startedAt: String(startedAt), utmSource: '', utmMedium: '', utmCampaign: '', ...utm })
  }, [])

  useEffect(() => {
    sending.current = false
    if (state.status === 'ok') track('generate_lead', { service: state.service, locale: state.locale })
  }, [state])

  if (state.status === 'ok')
    return (
      <div className="lead-done" role="status">
        <p className="lead-done-title">{t.successTitle}</p>
        <p>{t.successBody}</p>
      </div>
    )

  const errs = state.status === 'error' ? state.fieldErrors ?? {} : {}
  const err = (f: string) =>
    errs[f] ? <span className="lead-err" id={id(f) + '-err'}>{t.errors[errs[f] as keyof T['errors']] ?? t.errors.invalid}</span> : null
  const aria = (f: string) => (errs[f] ? { 'aria-invalid': true, 'aria-describedby': id(f) + '-err' } : {})
  const opt = <small> ({t.optional})</small>

  return (
    <form
      key={state.status === 'error' ? state.attempt : 0} // remount so every field (selects too) takes the kept values
      className="lead-form"
      // before hydration the browser posts to the server action itself; sourcePath then comes from the Referer
      action={hydrated ? formAction : submitLeadNoJs}
      onSubmit={(e) => {
        if (sending.current) e.preventDefault() // a double click must not send twice
        sending.current = true
      }}
    >
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="sourcePath" value={ctx.sourcePath} />
      <input type="hidden" name="startedAt" value={ctx.startedAt} />
      <input type="hidden" name="submissionId" value={sid} />
      <input type="hidden" name="utmSource" value={ctx.utmSource} />
      <input type="hidden" name="utmMedium" value={ctx.utmMedium} />
      <input type="hidden" name="utmCampaign" value={ctx.utmCampaign} />
      <div className="lead-hp" aria-hidden="true">
        <label htmlFor={id('hp')}>Leave empty</label>
        <input id={id('hp')} name="hp" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="lead-field">
        <label htmlFor={id('name')}>{t.name}</label>
        <input id={id('name')} name="name" defaultValue={v.name ?? defaults?.name} required maxLength={100} autoComplete="name" autoFocus={autoFocus} {...aria('name')} />
        {err('name')}
      </div>
      <p className="lead-hint">{t.contactHint}</p>
      <div className="lead-row">
        <div className="lead-field">
          <label htmlFor={id('email')}>{t.email}</label>
          <input id={id('email')} name="email" defaultValue={v.email ?? defaults?.email} type="email" autoComplete="email" maxLength={200} {...aria('email')} />
          {err('email')}
        </div>
        <div className="lead-field">
          <label htmlFor={id('phone')}>{t.phone}</label>
          <input id={id('phone')} name="phone" defaultValue={v.phone ?? defaults?.phone} type="tel" autoComplete="tel" maxLength={20} {...aria('phone')} />
          {err('phone')}
        </div>
      </div>
      <div className="lead-row">
        <div className="lead-field">
          <label htmlFor={id('lineId')}>{t.lineId}{opt}</label>
          <input id={id('lineId')} name="lineId" defaultValue={v.lineId ?? defaults?.lineId} maxLength={50} />
        </div>
        <div className="lead-field">
          <label htmlFor={id('website')}>{t.website}{opt}</label>
          <input id={id('website')} name="website" inputMode="url" autoComplete="url" defaultValue={v.website ?? defaults?.website} maxLength={300} {...aria('website')} />
          {err('website')}
        </div>
      </div>
      {variant === 'full' && (
        <div className="lead-field">
          <label htmlFor={id('company')}>{t.company}{opt}</label>
          <input id={id('company')} name="company" defaultValue={v.company ?? defaults?.company} autoComplete="organization" maxLength={100} />
        </div>
      )}
      <div className="lead-field">
        <label htmlFor={id('service')}>{t.service}</label>
        <select id={id('service')} name="service" required defaultValue={v.service ?? defaults?.service ?? ''} {...aria('service')}>
          <option value="" disabled>{t.chooseService}</option>
          {SERVICES.map((s) => <option key={s} value={s}>{t.services[s]}</option>)}
        </select>
        {err('service')}
      </div>
      <div className="lead-field">
        <label htmlFor={id('message')}>{t.message}{opt}</label>
        <textarea id={id('message')} name="message" defaultValue={v.message ?? defaults?.message} rows={3} maxLength={2000} />
      </div>
      <div className="lead-consent">
        <input id={id('consent')} name="consent" type="checkbox" defaultChecked={v.consent === 'on'} required {...aria('consent')} />
        <label htmlFor={id('consent')}>
          {t.consentBefore} <a href={localizePath('/privacy', locale)} target="_blank" rel="noopener">{t.consentLink}</a>
        </label>
        {err('consent')}
      </div>
      {state.status === 'error' && state.formError && <p className="lead-err" role="alert">{t.errors[state.formError]}</p>}
      <button className="btn" type="submit" disabled={isPending}>{isPending ? t.sending : t.submit}</button>
    </form>
  )
}
