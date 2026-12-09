/**
 * Phone-side Panchangam cache (user decision 2026-12-09).
 *
 * A Panchangam answer stays right for a stretch of ritual time: until the first of
 * tithi, nakshatra, yoga or karana ends, or until the next sunrise (when the vara
 * changes), whichever comes first. Inside that stretch the same date and place give
 * the same values, so asking the provider again only adds load.
 *
 * - Key: script, date, place (lat/lng at 2 decimals, time zone). Never name or gotra.
 * - Valid for ritual times from the one it was fetched for, up to 1 minute before
 *   the earliest change above. Asking about a later (or earlier) time is a miss.
 * - Only live answers are stored; errors and the bundled sample never are.
 * - Kept in localStorage (at most 20 entries; expired ones are dropped), so it also
 *   survives a reload and works offline for the rest of that window.
 */
import type { components } from "./schema";

type Panchangam = components["schemas"]["Panchangam"];

const KEY = "saarathi.panchangam.v1";
const MAX = 20;
const MARGIN_MS = 60_000;

export interface PlaceKey {
  lang: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  lat: number;
  lng: number;
  tz: string;
}

interface Entry {
  from: number; // ritual instant it was fetched for (ms)
  until: number; // first change minus the margin (ms)
  p: Panchangam;
}

const keyOf = (q: PlaceKey) => [q.lang, q.date, q.lat.toFixed(2), q.lng.toFixed(2), q.tz].join("|");

/** The UTC offset the provider used that day, e.g. "+05:30" (taken from sunrise). */
function offsetOf(p: Panchangam): string {
  const m = /([+-]\d{2}:\d{2}|Z)$/.exec(p.sunrise);
  return m ? m[1]! : "Z";
}

/** The ritual moment (date + HH:MM at the place) as epoch ms, using that day's offset. */
export function ritualInstant(date: string, time: string, offset: string): number {
  return Date.parse(`${date}T${time}:00${offset}`);
}

/** When this answer stops being right: the earliest anga end or the next sunrise, minus 1 minute. */
export function validUntil(p: Panchangam, ritualMs: number): number {
  const ends = Object.values(p.transitions ?? {})
    .map((t) => (t?.end_time ? Date.parse(t.end_time) : NaN))
    .filter((t) => Number.isFinite(t) && t > ritualMs);
  const sunrise = Date.parse(p.sunrise);
  // Before today's sunrise the vara is still yesterday's; after it, it changes at
  // tomorrow's sunrise (about 24 h later; it moves by a few minutes a day, so take 15 off).
  const varaEnds = ritualMs < sunrise ? sunrise : sunrise + 24 * 3600_000 - 15 * 60_000;
  return Math.min(varaEnds, ...ends) - MARGIN_MS;
}

function load(): Record<string, Entry> {
  try {
    const raw = localStorage.getItem(KEY);
    const v = raw ? (JSON.parse(raw) as unknown) : null;
    return v && typeof v === "object" ? (v as Record<string, Entry>) : {};
  } catch {
    return {};
  }
}

function save(all: Record<string, Entry>) {
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* storage full or blocked: the cache is only a saving */
  }
}

/** The stored Panchangam for this date, place and ritual time, if still valid. */
export function getCached(q: PlaceKey): Panchangam | null {
  const e = load()[keyOf(q)];
  if (!e) return null;
  const at = ritualInstant(q.date, q.time, offsetOf(e.p));
  return at >= e.from && at < e.until ? e.p : null;
}

/** Store a live answer (never an error or the sample). */
export function putCached(q: PlaceKey, p: Panchangam) {
  const from = ritualInstant(q.date, q.time, offsetOf(p));
  if (!Number.isFinite(from) || !p.sunrise) return;
  const until = validUntil(p, from);
  if (!(until > from)) return;
  const now = Date.now();
  const all = load();
  // Drop entries whose window has passed in real time, then keep the newest MAX.
  const kept = Object.entries(all).filter(([, e]) => e.until > now - 24 * 3600_000);
  kept.push([keyOf(q), { from, until, p }]);
  save(Object.fromEntries(kept.slice(-MAX)));
}

/** For tests. */
export function clearPanchangamCache() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
