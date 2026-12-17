/**
 * What a visitor without JavaScript typed, carried from a refused post to /contact so the form comes back filled.
 * It rides in a short-lived httpOnly cookie, never the URL: it is personal data.
 */
export const DRAFT_COOKIE = 'k10_lead_draft'
const FIELDS = ['name', 'email', 'phone', 'lineId', 'company', 'website', 'service', 'message'] as const
type Field = (typeof FIELDS)[number]
export type Draft = { values: Partial<Record<Field, string>>; from?: string }

const enc = (d: Draft) => Buffer.from(JSON.stringify(d)).toString('base64url')

export function encodeDraft(fd: FormData, from: string): string {
  const values: Draft['values'] = {}
  for (const k of FIELDS) {
    const v = String(fd.get(k) ?? '').slice(0, 2000)
    if (v) values[k] = v
  }
  let s = enc({ values, from })
  // a cookie holds about 4 KB: cut a very long message rather than lose everything
  while (s.length > 3800 && values.message) {
    values.message = values.message.slice(0, Math.floor(values.message.length * 0.8))
    s = enc({ values, from })
  }
  return s
}

export function decodeDraft(raw: string | undefined): Draft {
  try {
    const d = JSON.parse(Buffer.from(raw ?? '', 'base64url').toString())
    const values: Draft['values'] = {}
    for (const k of FIELDS) if (typeof d.values?.[k] === 'string') values[k] = d.values[k].slice(0, 2000)
    const from = typeof d.from === 'string' && /^\/(?!\/)/.test(d.from) ? d.from.slice(0, 300) : undefined
    return { values, from }
  } catch {
    return { values: {} }
  }
}
