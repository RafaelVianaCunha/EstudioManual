// Leituras cumulativas. Nunca juntar contadores de duas datas para compor uma linha.
export const windows = [1, 24, 72, 168]
export const tolerance = (t) => Math.min(24, Math.max(0.5, t * 0.2))
export function inside(m, t) {
  return m.hours != null && Math.abs(m.hours - t) <= tolerance(t)
}
export function nextReading(p, rows, now = Date.now()) {
  if (!p?.published) return null
  const start = Date.parse(p.published)
  for (const hour of windows) {
    const at = start + hour * 36e5
    const span = tolerance(hour) * 36e5
    if (at + span < now || rows.some((m) => m.post === p.id && inside(m, hour))) continue
    return { hour, at, close: at + span, due: at - span <= now, post: p }
  }
  return null
}
export function selectReadings(rows, range, metric) {
  const selected = new Map()
  const dist = (r) => (range === 'latest' ? 0 : Math.abs(r.hours - Number(range)))
  for (const m of rows) {
    if (range !== 'latest' && !inside(m, Number(range))) continue
    const last = selected.get(m.post)
    if (!last) {
      selected.set(m.post, m)
      continue
    }
    const has = m.values[metric] != null
    const previous = last.values[metric] != null
    if (has !== previous) {
      if (has) selected.set(m.post, m)
      continue
    }
    if (dist(m) < dist(last) || (dist(m) === dist(last) && m.observed > last.observed)) selected.set(m.post, m)
  }
  return Array.from(selected.values())
}
export const counts = ['views', 'shares', 'followers', 'saves', 'likes', 'comments', 'viewers', 'reach']
export function changes(m, rows) {
  const prev = rows
    .filter((r) => r.post === m.post && r.origin === m.origin && r.observed < m.observed)
    .sort((a, b) => b.observed.localeCompare(a.observed))
    .find((r) => counts.some((k) => r.values[k] != null && m.values[k] != null))
  if (!prev) return null
  const elapsed = (Date.parse(m.observed) - Date.parse(prev.observed)) / 1000
  const delta = counts
    .filter((k) => prev.values[k] != null && m.values[k] != null)
    .map((k) => [k, m.values[k] - prev.values[k]])
  return { prev, elapsed, delta }
}
