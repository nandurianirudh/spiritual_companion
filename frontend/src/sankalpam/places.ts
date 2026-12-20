/** Preset ritual locations. The backend only needs lat/lng/tz; `city` is a display label. */
export interface Place {
  id: string;
  city: string;
  /** The city in Telugu script, shown in Telugu mode (audit item 7). */
  te?: string;
  lat: number;
  lng: number;
  tz: string;
}

export const PLACES: readonly Place[] = [
  { id: "hyderabad", city: "Hyderabad", te: "హైదరాబాద్", lat: 17.385, lng: 78.486, tz: "Asia/Kolkata" },
  { id: "vijayawada", city: "Vijayawada", te: "విజయవాడ", lat: 16.5062, lng: 80.648, tz: "Asia/Kolkata" },
  { id: "tempalle", city: "Tempalle (Gannavaram)", te: "తెంపల్లె (గన్నవరం)", lat: 16.59, lng: 80.831, tz: "Asia/Kolkata" },
  { id: "peddamuttevi", city: "Peddamuttevi (Movva)", te: "పెదముత్తేవి (మొవ్వ)", lat: 16.226, lng: 80.917, tz: "Asia/Kolkata" },
  { id: "visakhapatnam", city: "Visakhapatnam", te: "విశాఖపట్నం", lat: 17.6868, lng: 83.2185, tz: "Asia/Kolkata" },
  { id: "tirupati", city: "Tirupati", te: "తిరుపతి", lat: 13.6288, lng: 79.4192, tz: "Asia/Kolkata" },
  { id: "warangal", city: "Warangal", te: "వరంగల్", lat: 17.9689, lng: 79.5941, tz: "Asia/Kolkata" },
  { id: "bengaluru", city: "Bengaluru", te: "బెంగళూరు", lat: 12.9716, lng: 77.5946, tz: "Asia/Kolkata" },
  { id: "chennai", city: "Chennai", te: "చెన్నై", lat: 13.0827, lng: 80.2707, tz: "Asia/Kolkata" },
  { id: "mumbai", city: "Mumbai", te: "ముంబై", lat: 19.076, lng: 72.8777, tz: "Asia/Kolkata" },
  { id: "delhi", city: "New Delhi", te: "న్యూ ఢిల్లీ", lat: 28.6139, lng: 77.209, tz: "Asia/Kolkata" },
  { id: "dallas", city: "Dallas", te: "డాలస్", lat: 32.7767, lng: -96.797, tz: "America/Chicago" },
  { id: "edison", city: "Edison, NJ", te: "ఎడిసన్, న్యూ జెర్సీ", lat: 40.5187, lng: -74.4121, tz: "America/New_York" },
  { id: "san-jose", city: "San Jose", te: "శాన్ హోసే", lat: 37.3382, lng: -121.8863, tz: "America/Los_Angeles" },
  { id: "london", city: "London", te: "లండన్", lat: 51.5072, lng: -0.1276, tz: "Europe/London" },
  { id: "singapore", city: "Singapore", te: "సింగపూర్", lat: 1.3521, lng: 103.8198, tz: "Asia/Singapore" },
  { id: "sydney", city: "Sydney", te: "సిడ్నీ", lat: -33.8688, lng: 151.2093, tz: "Australia/Sydney" },
];

export const DEFAULT_PLACE = PLACES[0]!;

/** A place's name in the script the app is shown in. */
export const placeName = (p: { city: string; te?: string }, lang: "te" | "en") => (lang === "te" && p.te ? p.te : p.city);

/** Today's date and current HH:MM in `tz`: what the ritual-time form starts with. */
export function nowIn(tz: string, now = new Date()): { date: string; time: string } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

/** The default time zone for showing dates and times: India Standard Time (user decision 2026-12-20). */
export const DEFAULT_TZ = "Asia/Kolkata";

/** Is `tz` a time zone this browser knows? */
export function validTz(tz: unknown): tz is string {
  if (typeof tz !== "string" || !tz || tz.length > 64) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/** Short label shown after every time: "IST" for India, else the zone's own short name ("CST", "GMT+8"). */
export function zoneLabel(tz: string): string {
  if (tz === "Asia/Kolkata" || tz === "Asia/Calcutta") return "IST";
  try {
    const part = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "short" }).formatToParts(new Date()).find((p) => p.type === "timeZoneName");
    return part?.value ?? tz;
  } catch {
    return tz;
  }
}

/** Minutes the zone is ahead of UTC at `instant`. */
function offsetMinutes(instant: number, tz: string): number {
  const { date, time } = nowIn(tz, new Date(instant));
  const [y, mo, d] = date.split("-").map(Number) as [number, number, number];
  const [h, mi] = time.split(":").map(Number) as [number, number];
  return Math.round((Date.UTC(y, mo - 1, d, h, mi) - Math.floor(instant / 60000) * 60000) / 60000);
}

/** The moment that reads `date` `time` on a clock in `tz` (epoch ms). */
export function instantIn(date: string, time: string, tz: string): number {
  const [y, mo, d] = date.split("-").map(Number) as [number, number, number];
  const [h, mi] = time.split(":").map(Number) as [number, number];
  const asUtc = Date.UTC(y, mo - 1, d, h, mi);
  let t = asUtc - offsetMinutes(asUtc, tz) * 60000;
  t = asUtc - offsetMinutes(t, tz) * 60000; // second pass settles a daylight-saving change
  return t;
}

/** A date and time read in `from` time zone, as the clock in `to` shows the same moment. */
export function convertClock(date: string, time: string, from: string, to: string): { date: string; time: string } {
  if (from === to) return { date, time };
  return nowIn(to, new Date(instantIn(date, time, from)));
}

/** "10:24 PM" / "22:24" style clock for a moment, in `tz`, in the app's script. */
export function clockIn(instant: number | Date, tz: string, lang: "te" | "en"): string {
  return new Intl.DateTimeFormat(lang === "te" ? "te-IN" : "en-IN", { timeZone: tz, hour: "numeric", minute: "2-digit" }).format(instant);
}

/** The short list in Settings, then "More time zones" opens every zone the browser knows. */
export const COMMON_ZONES: { tz: string; en: string; te: string }[] = [
  { tz: "Asia/Kolkata", en: "India (IST)", te: "భారతదేశం (IST)" },
  { tz: "America/Chicago", en: "US Central", te: "అమెరికా సెంట్రల్" },
  { tz: "America/New_York", en: "US Eastern", te: "అమెరికా ఈస్టర్న్" },
  { tz: "America/Los_Angeles", en: "US Pacific", te: "అమెరికా పసిఫిక్" },
  { tz: "Europe/London", en: "UK", te: "యునైటెడ్ కింగ్‌డమ్" },
  { tz: "Asia/Singapore", en: "Singapore", te: "సింగపూర్" },
  { tz: "Australia/Sydney", en: "Sydney", te: "సిడ్నీ" },
];

/** Every IANA zone the browser knows (falls back to the short list on old browsers). */
export function allZones(): string[] {
  const intl = Intl as unknown as { supportedValuesOf?: (k: string) => string[] };
  try {
    const list = intl.supportedValuesOf?.("timeZone");
    if (list && list.length) return list;
  } catch {
    /* fall through */
  }
  return COMMON_ZONES.map((z) => z.tz);
}
