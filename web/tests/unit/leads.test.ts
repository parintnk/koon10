import { describe, expect, it } from 'vitest'
import { clientIp, ipHash, leadSchema } from '@/lib/leads'

const base = { name: 'Pat', service: 'seo', consent: 'on', locale: 'th', sourcePath: '/', startedAt: '1700000000000', hp: '', submissionId: '6f1c2b4e-8a3d-4c2e-9b7a-1d2e3f4a5b6c' }
const ok = { ...base, email: 'pat@example.com' }

describe('leadSchema', () => {
  it('needs email or phone', () => {
    expect(leadSchema.safeParse(base).success).toBe(false)
    expect(leadSchema.safeParse({ ...base, phone: '081 234 5678' }).success).toBe(true)
    expect(leadSchema.safeParse(ok).success).toBe(true)
  })
  it('requires consent', () => {
    expect(leadSchema.safeParse({ ...ok, consent: undefined }).success).toBe(false)
  })
  it('rejects a bad email and an unknown service', () => {
    expect(leadSchema.safeParse({ ...ok, email: 'nope' }).success).toBe(false)
    expect(leadSchema.safeParse({ ...ok, service: 'ads' }).success).toBe(false)
  })
  it('treats empty optional inputs as absent', () => {
    const r = leadSchema.parse({ ...ok, phone: '', website: '', lineId: '' })
    expect(r.phone).toBeUndefined()
    expect(r.website).toBeUndefined()
  })
  it('normalises a bare website', () => {
    expect(leadSchema.parse({ ...ok, website: 'example.com' }).website).toBe('https://example.com')
    expect(leadSchema.parse({ ...ok, website: 'http://a.co/x' }).website).toBe('http://a.co/x')
    expect(leadSchema.safeParse({ ...ok, website: 'not a url' }).success).toBe(false)
  })
  it('only accepts a site-relative sourcePath', () => {
    expect(leadSchema.safeParse({ ...ok, sourcePath: 'https://evil.test/' }).success).toBe(false)
  })
  it('coerces startedAt to a number', () => {
    expect(leadSchema.parse({ ...ok, startedAt: '1700000000000' }).startedAt).toBe(1700000000000)
  })
})

describe('client ip', () => {
  it('rate-limit key is the proxy-appended address', () => {
    expect(clientIp(new Headers({ 'x-forwarded-for': '1.2.3.4, 203.0.113.9' }))).toBe('203.0.113.9')
    expect(clientIp(new Headers({ 'x-real-ip': '198.51.100.1' }))).toBe('198.51.100.1')
    expect(clientIp(new Headers())).toBe('local')
  })
  it('hashes, never stores the raw address', () => {
    expect(ipHash('9.9.9.9')).toMatch(/^[0-9a-f]{64}$/)
    expect(ipHash('9.9.9.9')).not.toBe(ipHash('9.9.9.8'))
  })
})

describe('leadSchema: spam guards (Plan 3)', () => {
  it('rejects an empty or zero startedAt', () => {
    expect(leadSchema.safeParse({ ...base, email: 'a@b.co', startedAt: '' }).success).toBe(false)
    expect(leadSchema.safeParse({ ...base, email: 'a@b.co', startedAt: '0' }).success).toBe(false)
  })
  it('requires a UUID submissionId', () => {
    expect(leadSchema.safeParse({ ...base, email: 'a@b.co', submissionId: 'x' }).success).toBe(false)
    expect(leadSchema.safeParse({ ...base, email: 'a@b.co' }).success).toBe(true)
  })
})

describe('leadSchema: final review fixes', () => {
  it('cuts a long campaign value to 100 characters instead of refusing the lead', () => {
    const r = leadSchema.safeParse({ ...ok, utmCampaign: 'c'.repeat(150), utmSource: ' s ', utmMedium: 'm'.repeat(101) })
    expect(r.success).toBe(true)
    expect(r.data).toMatchObject({ utmCampaign: 'c'.repeat(100), utmSource: 's', utmMedium: 'm'.repeat(100) })
  })
})
