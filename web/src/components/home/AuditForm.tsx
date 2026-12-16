'use client'
import { useState } from 'react'
import { track } from '@/lib/analytics'

// ponytail: Plan 1 only acknowledges; Plan 2 posts the lead to Payload.
export function AuditForm({ id, className, locale, t }: { id: string; className: string; locale: string; t: { label: string; placeholder: string; submit: string; thanks: string } }) {
  const [done, setDone] = useState(false)
  return (
    <form className={className} onSubmit={(e) => { e.preventDefault(); track('audit_url_submit', { locale }); setDone(true) }}>
      <label htmlFor={id} hidden>{t.label}</label>
      <input id={id} type="text" inputMode="url" autoComplete="url" placeholder={t.placeholder} required />
      <button className="btn" type="submit">{done ? t.thanks : t.submit}</button>
    </form>
  )
}
