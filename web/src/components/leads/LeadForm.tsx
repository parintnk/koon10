'use client'
import { useActionState, useEffect, useRef, useState } from 'react'
import { submitLead, type LeadState } from '@/app/(frontend)/actions/submitLead'
import { track } from '@/lib/analytics'
import { localizePath } from '@/i18n/routing'
import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { UTM_KEY } from './UtmCapture'

type T = Dictionary['form']
const SERVICES = ['web-design', 'seo', 'aeo', 'bundle', 'unsure'] as const

export function LeadForm({ variant, locale, t, defaults, autoFocus }: {
  variant: 'full' | 'audit'
  locale: Locale
  t: T
  defaults?: { website?: string }
  autoFocus?: boolean
}) {
  const [state, formAction, isPending] = useActionState<LeadState, FormData>(submitLead, { status: 'idle' })
  const [ctx, setCtx] = useState({ sourcePath: '', startedAt: '', utmSource: '', utmMedium: '', utmCampaign: '' })
  const sending = useRef(false)
  const id = (f: string) => `lead-${variant}-${f}`

  useEffect(() => {
    let utm = {}
    try {
      utm = JSON.parse(sessionStorage.getItem(UTM_KEY) ?? '{}')
    } catch {}
    setCtx({ sourcePath: location.pathname, startedAt: String(Date.now()), utmSource: '', utmMedium: '', utmCampaign: '', ...utm })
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
      className="lead-form"
      action={formAction}
      onSubmit={(e) => {
        if (sending.current) e.preventDefault() // a double click must not send twice
        sending.current = true
      }}
    >
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="sourcePath" value={ctx.sourcePath} />
      <input type="hidden" name="startedAt" value={ctx.startedAt} />
      <input type="hidden" name="utmSource" value={ctx.utmSource} />
      <input type="hidden" name="utmMedium" value={ctx.utmMedium} />
      <input type="hidden" name="utmCampaign" value={ctx.utmCampaign} />
      <div className="lead-hp" aria-hidden="true">
        <label htmlFor={id('hp')}>Leave empty</label>
        <input id={id('hp')} name="hp" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="lead-field">
        <label htmlFor={id('name')}>{t.name}</label>
        <input id={id('name')} name="name" required maxLength={100} autoComplete="name" autoFocus={autoFocus} {...aria('name')} />
        {err('name')}
      </div>
      <p className="lead-hint">{t.contactHint}</p>
      <div className="lead-row">
        <div className="lead-field">
          <label htmlFor={id('email')}>{t.email}</label>
          <input id={id('email')} name="email" type="email" autoComplete="email" maxLength={200} {...aria('email')} />
          {err('email')}
        </div>
        <div className="lead-field">
          <label htmlFor={id('phone')}>{t.phone}</label>
          <input id={id('phone')} name="phone" type="tel" autoComplete="tel" maxLength={20} {...aria('phone')} />
          {err('phone')}
        </div>
      </div>
      <div className="lead-row">
        <div className="lead-field">
          <label htmlFor={id('lineId')}>{t.lineId}{opt}</label>
          <input id={id('lineId')} name="lineId" maxLength={50} />
        </div>
        <div className="lead-field">
          <label htmlFor={id('website')}>{t.website}{opt}</label>
          <input id={id('website')} name="website" inputMode="url" autoComplete="url" defaultValue={defaults?.website} maxLength={300} {...aria('website')} />
          {err('website')}
        </div>
      </div>
      {variant === 'full' && (
        <div className="lead-field">
          <label htmlFor={id('company')}>{t.company}{opt}</label>
          <input id={id('company')} name="company" autoComplete="organization" maxLength={100} />
        </div>
      )}
      <div className="lead-field">
        <label htmlFor={id('service')}>{t.service}</label>
        <select id={id('service')} name="service" required defaultValue="" {...aria('service')}>
          <option value="" disabled>{t.chooseService}</option>
          {SERVICES.map((s) => <option key={s} value={s}>{t.services[s]}</option>)}
        </select>
        {err('service')}
      </div>
      <div className="lead-field">
        <label htmlFor={id('message')}>{t.message}{opt}</label>
        <textarea id={id('message')} name="message" rows={3} maxLength={2000} />
      </div>
      <div className="lead-consent">
        <input id={id('consent')} name="consent" type="checkbox" required {...aria('consent')} />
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
