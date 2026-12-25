export function normalizePoints(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const p of raw) {
    const lat = Number(p?.lat);
    const lon = Number(p?.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) continue;
    const count = Number(p?.count);
    const w = Number.isFinite(count) ? count : 1;
    const joins = Array.isArray(p?.joins)
      ? p.joins.filter((d) => typeof d === "string").sort()
      : [];
    const unknown = Math.max(0, w - joins.length);
    out.push({ lat, lon, w, joins, unknown });
  }
  return out;
}

export function collectJoinDays(points) {
  const days = new Set();
  for (const p of points) for (const d of p.joins) days.add(d);
  return [...days].sort();
}

export function pointsJoinedBy(points, cutoffDay) {
  if (cutoffDay === null) return points;
  const out = [];
  for (const p of points) {
    let n = p.unknown;
    for (const d of p.joins) {
      if (d > cutoffDay) break;
      n++;
    }
    if (n > 0) out.push({ lat: p.lat, lon: p.lon, w: n });
  }
  return out;
}

export function formatDay(day) {
  const d = new Date(`${day}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return day;
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
