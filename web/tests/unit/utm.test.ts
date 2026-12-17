import { afterEach, describe, expect, it, vi } from 'vitest'
import { readUtm, UTM_KEY } from '@/components/leads/UtmCapture'

const store = () => {
  const m = new Map<string, string>()
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m }
}
const visit = (search: string) => vi.stubGlobal('location', { search })
afterEach(() => vi.unstubAllGlobals())

describe('readUtm', () => {
  it('keeps the first campaign of the session', () => {
    const s = store(); vi.stubGlobal('sessionStorage', s)
    visit('?utm_source=fb&utm_campaign=a'); expect(readUtm()).toMatchObject({ utmSource: 'fb', utmCampaign: 'a' })
    visit('?utm_source=google'); expect(readUtm()).toMatchObject({ utmSource: 'fb', utmCampaign: 'a' })
  })
  it('a first page view without UTM does not block a later ad click in the same tab', () => {
    const s = store(); vi.stubGlobal('sessionStorage', s)
    visit(''); expect(readUtm()).toEqual({})
    expect(s.m.has(UTM_KEY)).toBe(false)
    visit('?utm_source=fb'); expect(readUtm()).toMatchObject({ utmSource: 'fb' })
  })
  it('storage disabled: the UTM in this URL still counts', () => {
    vi.stubGlobal('sessionStorage', { getItem: () => { throw new Error('denied') }, setItem: () => { throw new Error('denied') } })
    visit('?utm_source=fb&utm_medium=cpc'); expect(readUtm()).toMatchObject({ utmSource: 'fb', utmMedium: 'cpc' })
  })
})
