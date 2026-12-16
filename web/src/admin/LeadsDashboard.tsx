import type { Payload } from 'payload'
import type { ReactNode } from 'react'
import { BarList, LineChart } from './charts'
import { countBy, weeklyCounts, type LeadRow } from './leadStats'

const SERVICE_TH: Record<string, string> = { 'web-design': 'ออกแบบเว็บไซต์', seo: 'SEO', aeo: 'AEO', bundle: 'แพ็กเกจรวม', unsure: 'ยังไม่แน่ใจ' }
const DAY = 86_400_000
const decode = (p: string) => {
  try {
    return decodeURI(p) // Thai slugs are stored percent-encoded
  } catch {
    return p
  }
}

function Card({ title, widget, children }: { title: string; widget: string; children: ReactNode }) {
  return (
    <section data-widget={widget} style={{ border: '1px solid var(--theme-elevation-150)', borderRadius: 8, padding: '16px 18px', background: 'var(--theme-elevation-0)' }}>
      <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>{title}</h3>
      {children}
    </section>
  )
}

/** Admin-only lead overview above the Payload dashboard (spec §13). Thai-first, like the admin. */
export async function LeadsDashboard({ payload, user, searchParams }: {
  payload: Payload
  user?: { role?: string } | null
  searchParams?: Record<string, string | string[] | undefined>
}) {
  if (user?.role !== 'admin') return null
  const now = new Date()
  const since = new Date(now.getTime() - 90 * DAY)
  const pick = searchParams?.leadsLocale
  const locale = pick === 'th' || pick === 'en' ? pick : undefined

  const [{ docs: recent }, { docs: waiting }] = await Promise.all([
    payload.find({
      collection: 'leads',
      where: { createdAt: { greater_than: since.toISOString() } },
      select: { createdAt: true, service: true, sourcePath: true, locale: true },
      depth: 0,
      pagination: false,
    }),
    payload.find({
      collection: 'leads',
      where: { status: { equals: 'new' } },
      select: { name: true, service: true, createdAt: true },
      sort: 'createdAt',
      depth: 0,
      limit: 10,
    }),
  ])
  const rows = recent as LeadRow[]
  const sources = countBy(rows, 'sourcePath', since).slice(0, 10)
  const weeks = weeklyCounts(rows, now, 12, locale)
  const filter = (v: string, label: string) => (
    <a key={v} href={`?leadsLocale=${v}`} style={{ fontWeight: (locale ?? 'all') === v ? 700 : 400, marginRight: 10 }}>{label}</a>
  )

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16, marginBottom: 32 }}>
      <Card title="ลูกค้าใหม่ต่อสัปดาห์" widget="weekly">
        <div style={{ fontSize: 13, marginBottom: 8 }}>{filter('all', 'ทั้งหมด')}{filter('th', 'ไทย')}{filter('en', 'อังกฤษ')}</div>
        <LineChart points={weeks.map((w) => ({ label: w.weekStart, value: w.count }))} />
        <p style={{ fontSize: 12, opacity: 0.6, margin: '6px 0 0' }}>12 สัปดาห์ล่าสุด (สัปดาห์เริ่มวันจันทร์)</p>
      </Card>
      <Card title="ลูกค้าแยกตามบริการ" widget="by-service">
        <BarList rows={countBy(rows, 'service', since)} labels={SERVICE_TH} />
        <p style={{ fontSize: 12, opacity: 0.6, margin: '10px 0 0' }}>90 วันล่าสุด</p>
      </Card>
      <Card title="หน้าที่ลูกค้ามาจาก" widget="sources">
        {!sources.length && <p style={{ opacity: 0.6 }}>—</p>}
        <table style={{ width: '100%', fontSize: 13, borderCollapse: 'collapse' }}>
          <tbody>
            {sources.map((r) => (
              <tr key={r.key}><td style={{ padding: '3px 0', wordBreak: 'break-all' }}>{decode(r.key)}</td><td style={{ textAlign: 'right' }}><b>{r.count}</b></td></tr>
            ))}
          </tbody>
        </table>
        <p style={{ fontSize: 12, opacity: 0.6, margin: '10px 0 0' }}>90 วันล่าสุด</p>
      </Card>
      <Card title="รอติดต่อกลับ" widget="follow-up">
        {waiting.length ? (
          <ol style={{ margin: 0, paddingLeft: 18, fontSize: 13, display: 'grid', gap: 4 }}>
            {waiting.map((l) => (
              <li key={l.id}>
                <a href={`/admin/collections/leads/${l.id}`}>{l.name}</a>{' '}
                <span style={{ opacity: 0.6 }}>· {SERVICE_TH[l.service] ?? l.service} · {new Date(l.createdAt).toLocaleDateString('th-TH', { timeZone: 'Asia/Bangkok' })}</span>
              </li>
            ))}
          </ol>
        ) : <p style={{ opacity: 0.6 }}>ไม่มีลูกค้าที่รอติดต่อ</p>}
      </Card>
    </div>
  )
}
