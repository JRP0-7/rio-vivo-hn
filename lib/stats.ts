import type { Report } from "./domain.ts";

export type Zone = { river: string; lat: number; lng: number; count: number; score: number; average: number };

export function rankZones(reports: Report[]): Zone[] {
  const zones = new Map<string, Zone>();
  for (const r of reports) {
    const lat = Number(r.lat.toFixed(3));
    const lng = Number(r.lng.toFixed(3));
    const key = `${r.river}|${lat}|${lng}`;
    const zone = zones.get(key) ?? { river: r.river, lat, lng, count: 0, score: 0, average: 0 };
    zone.count += 1;
    zone.score += r.severity;
    zone.average = zone.score / zone.count;
    zones.set(key, zone);
  }
  return [...zones.values()].sort((a, b) => b.score - a.score || b.count - a.count);
}

const HONDURAS_OFFSET = 6 * 3600_000;
const WEEK = 7 * 86400_000;

function weekStart(time: number) {
  const local = new Date(time - HONDURAS_OFFSET);
  const sinceMonday = (local.getUTCDay() + 6) % 7;
  return Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() - sinceMonday);
}

export function weekly(reports: Report[], now = Date.now(), weeks = 8) {
  const current = weekStart(now);
  const buckets = Array.from({ length: weeks }, (_, i) => ({ start: current - (weeks - 1 - i) * WEEK, count: 0 }));
  for (const r of reports) {
    const start = weekStart(Date.parse(r.created_at));
    const bucket = buckets.find((b) => b.start === start);
    if (bucket) bucket.count += 1;
  }
  return buckets.map((b) => ({ label: new Date(b.start).toISOString().slice(5, 10), count: b.count }));
}
