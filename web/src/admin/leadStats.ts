export type LeadRow = { createdAt: string; service: string; sourcePath?: string | null; locale?: string | null }

const DAY = 86_400_000
const BKK = 7 * 3_600_000 // Asia/Bangkok is UTC+7, no DST

/** Monday 00:00 Bangkok of the week containing t, as a "Bangkok-shifted" epoch (UTC fields read as Bangkok time). */
function weekStart(t: number): number {
  const local = t + BKK
  const day = Math.floor(local / DAY) * DAY
  const dow = (new Date(day).getUTCDay() + 6) % 7 // Mon=0
  return day - dow * DAY
}

export function weeklyCounts(leads: LeadRow[], now: Date, weeks = 12, locale?: 'th' | 'en') {
  const last = weekStart(now.getTime())
  const starts = Array.from({ length: weeks }, (_, i) => last - (weeks - 1 - i) * 7 * DAY)
  const counts = new Map(starts.map((s) => [s, 0]))
  for (const l of leads) {
    if (locale && l.locale !== locale) continue
    const s = weekStart(new Date(l.createdAt).getTime())
    if (counts.has(s)) counts.set(s, counts.get(s)! + 1)
  }
  return starts.map((s) => ({ weekStart: new Date(s).toISOString().slice(0, 10), count: counts.get(s)! }))
}

export function countBy(leads: LeadRow[], key: 'service' | 'sourcePath', since: Date) {
  const counts = new Map<string, number>()
  for (const l of leads) {
    if (new Date(l.createdAt) < since) continue
    const k = l[key] || '—'
    counts.set(k, (counts.get(k) ?? 0) + 1)
  }
  return [...counts]
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key))
}
