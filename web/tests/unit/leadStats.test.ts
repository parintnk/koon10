import { describe, expect, it } from 'vitest'
import { countBy, weeklyCounts, type LeadRow } from '@/admin/leadStats'

const now = new Date('2026-12-16T05:00:00Z') // Wed 12:00 Bangkok
const lead = (createdAt: string, over: Partial<LeadRow> = {}): LeadRow => ({ createdAt, service: 'seo', sourcePath: '/', locale: 'th', ...over })

describe('weeklyCounts', () => {
  it('buckets by Bangkok Monday weeks, zero-filled, oldest first', () => {
    const w = weeklyCounts(
      [lead('2026-12-14T17:30:00Z') /* Tue 00:30 BKK */, lead('2026-12-14T16:30:00Z') /* Mon 23:30 BKK */, lead('2026-12-01T00:00:00Z')],
      now,
    )
    expect(w).toHaveLength(12)
    expect(w.at(-1)).toEqual({ weekStart: '2026-12-14', count: 2 })
    expect(w.at(-2)).toEqual({ weekStart: '2026-12-07', count: 0 })
    expect(w.at(-3)).toEqual({ weekStart: '2026-11-30', count: 1 })
    expect(w[0].weekStart).toBe('2026-09-28')
  })
  it('splits Sunday 23:30 and Monday 00:00 Bangkok into different weeks', () => {
    const w = weeklyCounts([lead('2026-12-13T16:30:00Z'), lead('2026-12-13T17:00:00Z')], now)
    expect(w.at(-1)!.count).toBe(1)
    expect(w.at(-2)!.count).toBe(1)
  })
  it('drops leads older than the window', () => {
    expect(weeklyCounts([lead('2026-01-01T00:00:00Z')], now).reduce((s, x) => s + x.count, 0)).toBe(0)
  })
  it('filters by locale', () => {
    const rows = [lead('2026-12-15T00:00:00Z'), lead('2026-12-15T01:00:00Z', { locale: 'en' })]
    expect(weeklyCounts(rows, now, 12, 'en').at(-1)!.count).toBe(1)
    expect(weeklyCounts(rows, now).at(-1)!.count).toBe(2)
  })
})

describe('countBy', () => {
  it('sorts by count then key and respects since', () => {
    const rows = [
      lead('2026-12-10T00:00:00Z', { service: 'aeo' }),
      lead('2026-12-10T00:00:00Z', { service: 'seo' }),
      lead('2026-12-11T00:00:00Z', { service: 'seo' }),
      lead('2026-12-12T00:00:00Z', { service: 'bundle' }),
      lead('2026-01-01T00:00:00Z', { service: 'web-design' }),
    ]
    expect(countBy(rows, 'service', new Date('2026-09-17T00:00:00Z'))).toEqual([
      { key: 'seo', count: 2 },
      { key: 'aeo', count: 1 },
      { key: 'bundle', count: 1 },
    ])
  })
})
