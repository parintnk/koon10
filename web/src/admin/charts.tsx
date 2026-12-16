// Plain SVG/div charts rendered on the server: no chart library in the admin bundle.
const W = 600, H = 180, PAD = 28

export function LineChart({ points }: { points: { label: string; value: number }[] }) {
  const max = Math.max(1, ...points.map((p) => p.value))
  const step = (W - PAD * 2) / Math.max(1, points.length - 1)
  const xy = points.map((p, i) => [PAD + i * step, H - PAD - (p.value / max) * (H - PAD * 2)] as const)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={points.map((p) => `${p.label}: ${p.value}`).join(', ')} style={{ width: '100%', maxWidth: W, height: 'auto' }}>
      <line x1={PAD} x2={W - PAD} y1={H - PAD} y2={H - PAD} stroke="currentColor" opacity={0.2} />
      <polyline points={xy.map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke="#12A06B" strokeWidth={2.5} strokeLinejoin="round" />
      {xy.map(([x, y], i) => (
        <g key={points[i].label}>
          <circle cx={x} cy={y} r={3.5} fill="#12A06B" />
          {points[i].value > 0 && <text x={x} y={y - 9} textAnchor="middle" fontSize={11} fill="currentColor">{points[i].value}</text>}
          {i % 2 === points.length % 2 ? null : <text x={x} y={H - 8} textAnchor="middle" fontSize={10} fill="currentColor" opacity={0.6}>{points[i].label.slice(5)}</text>}
        </g>
      ))}
    </svg>
  )
}

export function BarList({ rows, labels = {} }: { rows: { key: string; count: number }[]; labels?: Record<string, string> }) {
  const max = Math.max(1, ...rows.map((r) => r.count))
  if (!rows.length) return <p style={{ opacity: 0.6 }}>—</p>
  return (
    <div style={{ display: 'grid', gap: 6 }}>
      {rows.map((r) => (
        <div key={r.key} data-key={r.key} style={{ display: 'grid', gridTemplateColumns: '9rem 1fr 2.5rem', alignItems: 'center', gap: 8, fontSize: 13 }}>
          <span>{labels[r.key] ?? r.key}</span>
          <span style={{ height: 10, borderRadius: 5, background: '#12A06B', width: `${(r.count / max) * 100}%`, minWidth: 4 }} />
          <b style={{ textAlign: 'right' }}>{r.count}</b>
        </div>
      ))}
    </div>
  )
}
