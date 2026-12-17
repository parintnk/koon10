'use server'

import config from '@payload-config'
import { randomUUID } from 'node:crypto'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { localizePath } from '@/i18n/routing'
import { getPayload } from 'payload'
import { clientIp, createLead, leadSchema } from '@/lib/leads'

export type LeadState =
  | { status: 'idle' }
  | { status: 'ok'; service: string; locale: string }
  | { status: 'error'; fieldErrors?: Record<string, string>; formError?: 'rate' | 'server' }

/** Error values are dictionary keys (form.errors.*), never display text. */
function errorKey(field: string, code: string): string {
  if (field === 'consent' || code === 'invalid_value') return field === 'consent' ? 'consent' : 'required'
  if (field === 'email' && code === 'custom') return 'contact'
  if (field === 'email') return 'email'
  if (field === 'name' || field === 'service') return 'required'
  return 'invalid'
}

export async function submitLead(_prev: LeadState, formData: FormData): Promise<LeadState> {
  return runLead(formData)
}

async function runLead(formData: FormData): Promise<LeadState> {
  const h = await headers()
  const raw = Object.fromEntries(formData.entries())
  if (!raw.sourcePath) {
    // no-JS submit: fall back to the page the form was on
    try {
      raw.sourcePath = new URL(h.get('referer') ?? '').pathname
    } catch {
      raw.sourcePath = '/'
    }
  }
  // no-JS post from a static page carries no id: this submit gets its own (no replay guard for it)
  if (!raw.submissionId) raw.submissionId = randomUUID()
  // no render time means the form was not rendered by us: answer like success, as for the honeypot
  if (!Number(raw.startedAt)) return { status: 'ok', service: String(raw.service ?? ''), locale: raw.locale === 'en' ? 'en' : 'th' }
  const parsed = leadSchema.safeParse(raw)
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? 'form')
      fieldErrors[field] ??= errorKey(field, issue.code)
    }
    return { status: 'error', fieldErrors }
  }
  try {
    const payload = await getPayload({ config })
    const r = await createLead(payload, parsed.data, { ip: clientIp(h), now: new Date() })
    if (!r.ok && r.error === 'rate') return { status: 'error', formError: 'rate' }
    // 'spam' looks like success so bots learn nothing
    return { status: 'ok', service: parsed.data.service, locale: parsed.data.locale }
  } catch (err) {
    console.error('submitLead failed', err)
    return { status: 'error', formError: 'server' }
  }
}

/**
 * The form's action before hydration (no JavaScript): same pipeline, then a 303 to /contact,
 * which shows the success panel or the error with the website kept.
 */
export async function submitLeadNoJs(formData: FormData): Promise<never> {
  const r = await runLead(formData)
  const locale = formData.get('locale') === 'en' ? 'en' : 'th'
  const contact = localizePath('/contact', locale)
  if (r.status === 'ok') redirect(contact + '?sent=1')
  const q = new URLSearchParams({ error: r.status === 'error' && r.formError ? r.formError : 'fields' })
  const website = String(formData.get('website') ?? '').slice(0, 300)
  if (website) q.set('website', website)
  redirect(contact + '?' + q)
}
