import { createHash } from 'node:crypto'
import type { Payload } from 'payload'
import { z } from 'zod'
import { SERVICES } from '../collections/Leads'

/** '' from an empty form input means "not given". */
const optional = <T extends z.ZodTypeAny>(schema: T) => z.preprocess((v) => (v === '' || v == null ? undefined : v), schema.optional())
const text = (max: number) => optional(z.string().trim().max(max))
/** Hidden values the visitor cannot see or fix (campaign names): cut to size instead of refusing the lead. */
const cut = (max: number) => optional(z.string().trim().transform((v) => v.slice(0, max)))

const website = z
  .string()
  .trim()
  .transform((v) => (/^https?:\/\//i.test(v) ? v : `https://${v}`))
  .refine((v) => {
    try {
      return new URL(v).hostname.includes('.') && !/\s/.test(v)
    } catch {
      return false
    }
  }, 'url')

export const leadSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    email: optional(z.email().max(200)),
    phone: optional(z.string().trim().regex(/^[+0-9 ()-]{6,20}$/)),
    lineId: text(50),
    company: text(100),
    website: optional(website),
    service: z.enum(SERVICES),
    message: text(2000),
    consent: z.literal('on'),
    locale: z.enum(['th', 'en']),
    sourcePath: z.string().startsWith('/').max(300),
    utmSource: cut(100),
    utmMedium: cut(100),
    utmCampaign: cut(100),
    startedAt: z.coerce.number().positive(), // '' and '0' (no render time) are refused; submitLead treats them as bots
    sentAt: optional(z.coerce.number().positive()), // JS only: the browser's submit time, on the same clock as its startedAt
    submissionId: z.uuid(),
    hp: z.string().max(500).optional().default(''), // honeypot: checked in createLead so bots see success
  })
  .refine((d) => d.email || d.phone, { path: ['email'], message: 'contact' })

export type LeadInput = z.infer<typeof leadSchema>

/** The last X-Forwarded-For hop is the one our proxy (Caddy) appended; earlier ones are client-supplied. */
export function clientIp(h: Headers): string {
  const xff = h.get('x-forwarded-for')
  if (xff) return xff.split(',').at(-1)!.trim()
  return h.get('x-real-ip')?.trim() || 'local'
}

export const ipHash = (ip: string) =>
  createHash('sha256').update(`${process.env.PAYLOAD_SECRET ?? ''}${ip}`).digest('hex')

export async function checkRateLimit(payload: Payload, hash: string, now: Date): Promise<boolean> {
  const limit = Number(process.env.LEAD_RATE_LIMIT ?? 5)
  const since = new Date(now.getTime() - 60 * 60 * 1000).toISOString()
  const { totalDocs } = await payload.count({
    collection: 'leads',
    where: { and: [{ ipHash: { equals: hash } }, { createdAt: { greater_than: since } }] },
  })
  return totalDocs < limit
}

const MIN_FILL_MS = 3000

export async function createLead(
  payload: Payload,
  input: LeadInput,
  ctx: { ip: string; now: Date },
): Promise<{ ok: true; id: string | number } | { ok: false; error: 'spam' | 'rate' }> {
  // with JS both times come from the visitor's clock (it may be minutes off ours); without JS both are ours
  if (input.hp || (input.sentAt ?? ctx.now.getTime()) - input.startedAt < MIN_FILL_MS) return { ok: false, error: 'spam' }
  // a replayed submit (double click, back + resend) is already stored: report success, store nothing
  const { totalDocs: seen } = await payload.count({ collection: 'leads', where: { submissionId: { equals: input.submissionId } } })
  if (seen) return { ok: true, id: input.submissionId }
  const hash = ipHash(ctx.ip)
  if (!(await checkRateLimit(payload, hash, ctx.now))) return { ok: false, error: 'rate' }
  const { hp: _hp, startedAt: _s, sentAt: _t, consent: _c, ...fields } = input
  try {
    const doc = await payload.create({
      collection: 'leads',
      overrideAccess: true,
      data: { ...fields, consent: true, consentAt: ctx.now.toISOString(), ipHash: hash, status: 'new' },
    })
    return { ok: true, id: doc.id }
  } catch (e) {
    // a concurrent submit with the same id inserted first (the unique index refused ours): that lead is stored
    const { totalDocs } = await payload.count({ collection: 'leads', where: { submissionId: { equals: input.submissionId } } })
    if (totalDocs) return { ok: true, id: input.submissionId }
    throw e
  }
}
