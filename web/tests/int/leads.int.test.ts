import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { randomUUID } from 'node:crypto'
import type { Payload } from 'payload'
import { getTestPayload, resetCollections } from './setup'
import { createLead, leadSchema, type LeadInput } from '@/lib/leads'

let payload: Payload
const now = new Date('2026-12-16T05:00:00Z')
const valid = (over: Record<string, unknown> = {}): LeadInput =>
  leadSchema.parse({
    name: 'Pat', email: 'pat@k10.test', service: 'seo', consent: 'on', locale: 'en',
    sourcePath: '/en/services/seo', utmSource: 'fb', startedAt: String(now.getTime() - 10_000), hp: '', submissionId: randomUUID(), ...over,
  })

beforeAll(async () => {
  payload = await getTestPayload()
})
afterEach(async () => {
  await resetCollections(payload, ['leads'])
  delete process.env.LEAD_RATE_LIMIT
})

describe('createLead', () => {
  it('creates a lead with consent timestamp and hashed ip', async () => {
    const r = await createLead(payload, valid(), { ip: '9.9.9.9', now })
    expect(r.ok).toBe(true)
    const doc = await payload.findByID({ collection: 'leads', id: (r as { id: number }).id })
    expect(doc).toMatchObject({ consent: true, status: 'new', locale: 'en', sourcePath: '/en/services/seo', utmSource: 'fb' })
    expect(new Date(doc.consentAt!).toISOString()).toBe(now.toISOString())
    expect(doc.ipHash).toMatch(/^[0-9a-f]{64}$/)
  })
  it('drops honeypot and too-fast submits silently', async () => {
    expect(await createLead(payload, valid({ hp: 'x' }), { ip: '9.9.9.9', now })).toEqual({ ok: false, error: 'spam' })
    expect(await createLead(payload, valid({ startedAt: String(now.getTime() - 1000) }), { ip: '9.9.9.9', now })).toEqual({ ok: false, error: 'spam' })
    expect((await payload.count({ collection: 'leads' })).totalDocs).toBe(0)
  })
  it('measures fill time on the client clock when the browser sends sentAt (a fast or slow clock still stores the lead)', async () => {
    const fast = now.getTime() + 10 * 60_000 // visitor's clock is 10 minutes ahead of the server
    const r = await createLead(payload, valid({ startedAt: String(fast - 5000), sentAt: String(fast) }), { ip: '9.9.9.9', now })
    expect(r.ok).toBe(true)
    expect(await createLead(payload, valid({ startedAt: String(fast - 1000), sentAt: String(fast) }), { ip: '9.9.9.9', now })).toEqual({ ok: false, error: 'spam' })
  })
  it('allows 5 per hour per IP, then refuses', async () => {
    process.env.LEAD_RATE_LIMIT = '5'
    for (let i = 0; i < 5; i++) expect((await createLead(payload, valid(), { ip: '9.9.9.9', now })).ok).toBe(true)
    expect(await createLead(payload, valid(), { ip: '9.9.9.9', now })).toEqual({ ok: false, error: 'rate' })
    expect((await createLead(payload, valid(), { ip: '8.8.8.8', now })).ok).toBe(true)
  })
})

describe('createLead replay', () => {
  it('a replayed submissionId stores one row and both calls succeed', async () => {
    const id = randomUUID()
    const a = await createLead(payload, valid({ submissionId: id }), { ip: '9.9.9.9', now })
    const b = await createLead(payload, valid({ submissionId: id }), { ip: '9.9.9.9', now })
    expect(a.ok && b.ok).toBe(true)
    expect((await payload.count({ collection: 'leads', where: { submissionId: { equals: id } } })).totalDocs).toBe(1)
  })
  it('a duplicate that passes the replay check before the first insert lands (concurrent submit) still reports success', async () => {
    const input = valid()
    await createLead(payload, input, { ip: '9.9.9.9', now })
    // the second request counted before the first one inserted: force that interleaving
    const count = vi.spyOn(payload, 'count').mockResolvedValueOnce({ totalDocs: 0 })
    const r = await createLead(payload, input, { ip: '9.9.9.9', now })
    count.mockRestore()
    expect(r).toEqual({ ok: true, id: input.submissionId })
    expect((await payload.count({ collection: 'leads', where: { submissionId: { equals: input.submissionId } } })).totalDocs).toBe(1)
  })
})

describe('leads access', () => {
  it('anonymous and editor cannot read leads; nobody creates through the API', async () => {
    await createLead(payload, valid(), { ip: '9.9.9.9', now })
    await resetCollections(payload, ['users'])
    await payload.create({ collection: 'users', data: { email: 'a@k10.test', password: 'pw-123456', role: 'admin' } })
    const editor = await payload.create({ collection: 'users', data: { email: 'e@k10.test', password: 'pw-123456', role: 'editor' } })
    await expect(payload.find({ collection: 'leads', overrideAccess: false })).rejects.toThrow()
    await expect(payload.find({ collection: 'leads', overrideAccess: false, user: editor })).rejects.toThrow()
    await expect(
      payload.create({ collection: 'leads', overrideAccess: false, data: { name: 'x', service: 'seo', consent: true, status: 'new' } }),
    ).rejects.toThrow()
  })
})
