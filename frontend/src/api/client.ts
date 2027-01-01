/**
 * The only module that talks to the backend. Every `/v1` call goes through
 * `request()` here, typed by `schema.ts` (generated from the backend's OpenAPI
 * schema, including its enums: Lang, Length, Purpose, SandhyaTime...).
 *
 * Failures (user decision 2026-12-09):
 * - 400 is the user's input: `invalid`, with the parameter at fault.
 * - 429 is the rate limit: `rate_limited` ("try again in a minute").
 * - 5xx, offline, timeout or a malformed body: `unavailable`.
 * Book texts then fall back to the copy the service worker saved on the device,
 * or to the bundled sample, and the header shows an offline badge (`offline.ts`).
 * The Sankalpam never falls back to a sample: the UI offers Retry or blanks.
 */
import { markBundled, markLive, markOffline, whenReconnected } from "./offline";
import { getCached, putCached, ritualInstant, validUntil } from "./panchangamCache";
import type { components } from "./schema";
import gotrasSample from "./sample-gotras.json";
import practicesSample from "./sample-practices.json";
import sankalpamSample from "./sample-sankalpam.json";

type S = components["schemas"];

export type Lang = "te" | "en";
export type Purpose = S["Practice"]["purposes"][number];
export type Length = S["Text"]["length"];
export type SandhyaTime = S["Sandhya"]["time"];
export type PatraCount = S["Patra"]["count"];

export type Panchangam = S["Panchangam"];
export type SankalpamResponse = S["SankalpamResponse"];
export type PanchangamResponse = S["PanchangamResponse"];
export type Practice = S["Practice"];
export type Gotra = S["Gotra"];
export type AchamanamResponse = S["Achamanam"];
export type PranayamamResponse = S["Pranayamam"];
export type ShuddhiResponse = S["Shuddhi"];
export type WakingResponse = S["Waking"];
export type UpacharasResponse = S["Upacharas"];
export type Upachara = S["Upachara"];
export type UpacharaItem = S["UpacharaItem"];
export type TextInfo = S["TextInfo"];
export type TextResponse = S["Text"];
export type SearchIndex = S["SearchIndex"];
export type PatraResponse = S["Patra"];
export type Vessel = S["Vessel"];
export type PatraMove = S["PatraMove"];
export type YajnopavitaResponse = S["Yajnopavita"];
export type GayatriResponse = S["Gayatri"];
export type SandhyaResponse = S["Sandhya"];
export type SandhyaStep = S["SandhyaStep"];
export type SandhyaLine = S["SandhyaLine"];

const API_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");
const FORCE_SAMPLE = import.meta.env.VITE_USE_SAMPLE === "1";
const TIMEOUT_MS = 15_000;
/** Set by the service worker on a response it served from its saved copy. */
export const OFFLINE_HEADER = "x-saarathi-offline";

// ---- One request helper ------------------------------------------------------------

export type ApiFailure =
  | { kind: "invalid"; param: string | null; message: string }
  | { kind: "rate_limited" }
  | { kind: "unavailable"; status: number };
export type ApiResult<T> = { kind: "ok"; data: T; offline: boolean } | ApiFailure;

type Opts = { signal?: AbortSignal; fetchImpl?: typeof fetch };

export async function request<T>(path: string, isValid: (b: unknown) => b is T, { signal, fetchImpl = fetch }: Opts = {}): Promise<ApiResult<T>> {
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetchImpl(`${API_URL}${path}`, {
      signal: signal ? anySignal(signal, timeout) : timeout,
      headers: { Accept: "application/json" },
    });
  } catch (e) {
    if (signal?.aborted) throw e; // the caller cancelled; not an outage
    return { kind: "unavailable", status: 0 };
  }
  const body: unknown = await res.json().catch(() => null);
  if (res.status === 400) {
    const err = (body as { error?: { param?: unknown; message?: unknown } } | null)?.error;
    return {
      kind: "invalid",
      param: typeof err?.param === "string" ? err.param : null,
      message: typeof err?.message === "string" ? err.message : "",
    };
  }
  if (res.status === 429) return { kind: "rate_limited" };
  if (!res.ok || !isValid(body)) return { kind: "unavailable", status: res.status };
  return { kind: "ok", data: body, offline: res.headers.get(OFFLINE_HEADER) === "1" };
}

/**
 * Either signal aborts the request. `AbortSignal.any` needs Safari 17.4+, so older iPhones
 * get a small fallback instead of every request failing (audit item 15).
 */
export function anySignal(a: AbortSignal, b: AbortSignal): AbortSignal {
  if (typeof AbortSignal.any === "function") return AbortSignal.any([a, b]);
  const c = new AbortController();
  for (const s of [a, b]) {
    if (s.aborted) {
      c.abort(s.reason);
      break;
    }
    s.addEventListener("abort", () => c.abort(s.reason), { once: true });
  }
  return c.signal;
}

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null;
/** A body guard: an object whose `key` is an array (or string, for `kind: "string"`). */
function has<T>(key: string, kind: "array" | "string" = "array") {
  return (b: unknown): b is T => isObj(b) && (kind === "array" ? Array.isArray(b[key]) : typeof b[key] === "string");
}

const memo = new Map<string, Promise<unknown>>();
const panchangamMemo = new Map<string, Promise<Panchangam | null>>();

/**
 * A book-text GET, shared by every caller for the session. Only a live or
 * saved answer is kept: a fallback after a network blip is never cached, so
 * the next call tries the network again.
 */
function cachedGet<T>(path: string, isValid: (b: unknown) => b is T, sample: () => T | Promise<T>, fetchImpl?: typeof fetch): Promise<T> {
  if (FORCE_SAMPLE) return Promise.resolve(sample());
  const hit = memo.get(path) as Promise<T> | undefined;
  if (hit) return hit;
  const p = request(path, isValid, { fetchImpl }).then((r) => {
    if (r.kind === "ok") {
      if (r.offline) markOffline();
      else markLive();
      return r.data;
    }
    memo.delete(path);
    markOffline();
    return Promise.resolve(sample()).then((v) => {
      if (v != null) markBundled(); // the copy that came with the app, not one saved on this device
      return v;
    });
  });
  memo.set(path, p);
  return p;
}

/** Forget every cached answer (tests, and when the connection comes back so saved copies get replaced). */
export function clearCache() {
  memo.clear();
  panchangamMemo.clear();
  sankalpamMemo.clear();
}
whenReconnected(clearCache);

// ---- Sankalpam and Panchangam (live only, never cached here) ------------------------

export interface PlaceQuery {
  lang: Lang;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  lat: number;
  lng: number;
  city: string;
  tz: string;
}

export interface SankalpamQuery extends PlaceQuery {
  purpose?: Purpose; // backend default: sandhya_pratah
  name?: string; // used by yajnopavita / pooja only
  gotra?: string;
}

type SankalpamSamples = Record<Lang, SankalpamResponse> & { blanks: Record<Lang, Record<Purpose, string>> };
const SANKALPAM_SAMPLES = sankalpamSample as unknown as SankalpamSamples;

/** The bundled 2026-08-29 Hyderabad Sankalpam (tests and the no-backend preview only). */
export function sampleSankalpam(lang: Lang): SankalpamResponse {
  return SANKALPAM_SAMPLES[lang];
}

/** The Sankalpam for `purpose` with every Panchangam value left as ____ ("continue with blanks"). */
export function blankSankalpam(lang: Lang, purpose: Purpose): string {
  return SANKALPAM_SAMPLES.blanks[lang][purpose];
}

/** Validation the form shares with the backend (panchangam/inputs.py), so a 400 is rare. */
export function checkPlace(q: Pick<PlaceQuery, "lat" | "lng" | "date" | "time">): "lat" | "lng" | "date" | "time" | null {
  if (!Number.isFinite(q.lat) || Math.abs(q.lat) > 90) return "lat";
  if (!Number.isFinite(q.lng) || Math.abs(q.lng) > 180) return "lng";
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(q.date);
  const d = m ? new Date(`${q.date}T00:00:00Z`) : null;
  if (!m || !d || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== q.date || +m[1]! < 1950 || +m[1]! > 2100) return "date";
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(q.time)) return "time";
  return null;
}

function placeParams(q: PlaceQuery): URLSearchParams {
  // lat/lng at 2 decimals (~1 km): the backend rounds to this anyway, and it keeps the
  // exact spot out of logs.
  return new URLSearchParams({ lang: q.lang, date: q.date, time: q.time, lat: q.lat.toFixed(2), lng: q.lng.toFixed(2), city: q.city, tz: q.tz });
}

export function buildSankalpamUrl(q: SankalpamQuery, base = API_URL): string {
  const params = placeParams(q);
  if (q.purpose) params.set("purpose", q.purpose);
  if (q.name?.trim()) params.set("name", q.name.trim());
  if (q.gotra?.trim()) params.set("gotra", q.gotra.trim());
  return `${base}/v1/sankalpam?${params}`;
}

export type SankalpamResult = { kind: "live"; data: SankalpamResponse } | { kind: "sample"; data: SankalpamResponse } | ApiFailure;

const isSankalpam = (b: unknown): b is SankalpamResponse => has<SankalpamResponse>("sankalpam", "string")(b) && isObj((b as SankalpamResponse).panchangam);

/**
 * Sankalpams already built this session, reused while their Panchangam is still right
 * (same window as panchangamCache.ts). Memory only: the text can carry the name and
 * gotra, so it is never written to storage.
 */
const sankalpamMemo = new Map<string, { from: number; until: number; data: SankalpamResponse }>();

function sankalpamKey(q: SankalpamQuery): string {
  const u = new URL(buildSankalpamUrl(q, "http://x"));
  u.searchParams.delete("time");
  return u.search;
}

export async function fetchSankalpam(q: SankalpamQuery, opts: Opts = {}): Promise<SankalpamResult> {
  if (FORCE_SAMPLE) return { kind: "sample", data: sampleSankalpam(q.lang) };
  const key = sankalpamKey(q);
  const hit = sankalpamMemo.get(key);
  if (hit) {
    const offset = /([+-]\d{2}:\d{2}|Z)$/.exec(hit.data.panchangam.sunrise)?.[1] ?? "Z";
    const at = ritualInstant(q.date, q.time, offset);
    if (at >= hit.from && at < hit.until) return { kind: "live", data: hit.data };
  }
  const r = await request(buildSankalpamUrl(q, ""), isSankalpam, opts);
  if (r.kind !== "ok") return r;
  const p = r.data.panchangam;
  putCached(q, p); // the flow's sunrise/sunset check reuses it instead of asking again
  const offset = /([+-]\d{2}:\d{2}|Z)$/.exec(p.sunrise)?.[1] ?? "Z";
  const from = ritualInstant(q.date, q.time, offset);
  if (Number.isFinite(from)) sankalpamMemo.set(key, { from, until: validUntil(p, from), data: r.data });
  return { kind: "live", data: r.data };
}


/**
 * Today's Panchangam (sunrise/sunset) for a place. Served from the phone-side cache
 * (panchangamCache.ts) while still valid, else fetched once and shared by every card
 * that asks for the same date/place/minute. Null if it can't be fetched (the UI then
 * keeps its clock-only default).
 */
export function fetchPanchangam(q: PlaceQuery, fetchImpl?: typeof fetch): Promise<Panchangam | null> {
  if (FORCE_SAMPLE) return Promise.resolve(sampleSankalpam(q.lang).panchangam);
  const saved = getCached(q);
  if (saved) return Promise.resolve(saved);
  const path = `/v1/panchangam?${placeParams(q)}`;
  const hit = panchangamMemo.get(path);
  if (hit) return hit;
  const real = request(path, (b): b is PanchangamResponse => isObj(b) && isObj(b.panchangam), { fetchImpl }).then((r) => {
    if (r.kind === "ok") {
      putCached(q, r.data.panchangam);
      return r.data.panchangam;
    }
    panchangamMemo.delete(path);
    return null;
  });
  panchangamMemo.set(path, real);
  return real;
}

// ---- Practices, pravara, gotras -----------------------------------------------------

const PRACTICE_SAMPLES = practicesSample as unknown as Record<Lang, { practices: Practice[] }>;

/** Practices list; falls back to the bundled copy so Today always renders. */
export function fetchPractices(lang: Lang, fetchImpl?: typeof fetch): Promise<Practice[]> {
  return cachedGet(`/v1/practices?lang=${lang}`, has<{ practices: Practice[] }>("practices"), () => PRACTICE_SAMPLES[lang], fetchImpl).then(
    (b) => b.practices,
  );
}

/** A practice's title from the bundled list, for the heading while the live one loads. */
export function practiceTitle(id: string, lang: Lang): string | null {
  return PRACTICE_SAMPLES[lang].practices.find((p) => p.id === id)?.title ?? null;
}

export type PravaraResult = { kind: "ok"; text: string } | ApiFailure;

export async function fetchPravara(q: { lang: Lang; gotra: string; name?: string }, fetchImpl?: typeof fetch): Promise<PravaraResult> {
  const params = new URLSearchParams({ lang: q.lang, gotra: q.gotra });
  if (q.name?.trim()) params.set("name", q.name.trim());
  const r = await request(`/v1/pravara?${params}`, has<{ pravara: string }>("pravara", "string"), { fetchImpl });
  return r.kind === "ok" ? { kind: "ok", text: r.data.pravara } : r;
}

/** Gotras with pravara data; falls back to the bundled copy so Profile always has the list. */
export function fetchGotras(fetchImpl?: typeof fetch): Promise<Gotra[]> {
  return cachedGet("/v1/gotras", has<{ gotras: Gotra[] }>("gotras"), () => gotrasSample as unknown as { gotras: Gotra[] }, fetchImpl).then((b) => b.gotras);
}

// ---- Achamanam, pranayamam, pooja, recitation texts ---------------------------------

type PoojaSamples = Record<Lang, { upacharas: UpacharasResponse; shuddhi: ShuddhiResponse; waking: WakingResponse; patra: Record<"5" | "2", PatraResponse> }>;
/** Loads the bundled copies (lazy chunks) once while online, so the service worker saves them. */
export function warmSamples(): Promise<unknown> {
  if (!navigator.onLine) return Promise.resolve();
  const idle = (fn: () => void) => ("requestIdleCallback" in window ? window.requestIdleCallback(fn) : setTimeout(fn, 2000));
  return new Promise<void>((done) =>
    idle(() => {
      void Promise.allSettled([poojaSamples(), yajnopavitaSamples(), import("./sample-sandhya.json")]).then(() => done());
    }),
  );
}

const poojaSamples = () => import("./sample-pooja.json").then((m) => m.default as unknown as PoojaSamples);

/** Achamanam or Pranayamam with their guided steps. Null if neither the service nor a saved copy answers. */
export async function fetchGuide<T extends "achamanam" | "pranayamam">(
  step: T,
  lang: Lang,
  fetchImpl?: typeof fetch,
): Promise<(T extends "achamanam" ? AchamanamResponse : PranayamamResponse) | null> {
  type R = T extends "achamanam" ? AchamanamResponse : PranayamamResponse;
  return cachedGet<R | null>(`/v1/${step}?lang=${lang}`, (b): b is R => isObj(b) && "steps" in b, () => null, fetchImpl);
}

/** Vessel layout for the pooja setup step (5 or 2 patras); falls back to the bundled copy. */
export function fetchPatra(count: PatraCount, lang: Lang, fetchImpl?: typeof fetch): Promise<PatraResponse> {
  return cachedGet(`/v1/patra?lang=${lang}&count=${count}`, has<PatraResponse>("vessels"), () => poojaSamples().then((s) => s[lang].patra[String(count) as "5" | "2"]), fetchImpl);
}

/** The 16 upacharas; falls back to the bundled copy so the pooja flow always renders. */
export function fetchUpacharas(lang: Lang, fetchImpl?: typeof fetch): Promise<UpacharasResponse> {
  return cachedGet(`/v1/upacharas?lang=${lang}`, has<UpacharasResponse>("upacharas"), () => poojaSamples().then((s) => s[lang].upacharas), fetchImpl);
}

export function fetchShuddhi(lang: Lang, fetchImpl?: typeof fetch): Promise<ShuddhiResponse> {
  return cachedGet(`/v1/shuddhi?lang=${lang}`, has<ShuddhiResponse>("steps"), () => poojaSamples().then((s) => s[lang].shuddhi), fetchImpl);
}

/** The recitation list; null if neither the service nor a saved copy answers. */
/** Waking the Lord (Stutimala pp.30-31), between Shuddhi and Achamanam in the pooja. */
export function fetchWaking(lang: Lang, fetchImpl?: typeof fetch): Promise<WakingResponse> {
  return cachedGet(`/v1/waking?lang=${lang}`, has<WakingResponse>("verses_text"), () => poojaSamples().then((s) => s[lang].waking), fetchImpl);
}

export function fetchTexts(lang: Lang, fetchImpl?: typeof fetch): Promise<TextInfo[] | null> {
  return cachedGet<{ texts: TextInfo[] } | null>(`/v1/texts?lang=${lang}`, has<{ texts: TextInfo[] }>("texts"), () => null, fetchImpl).then(
    (b) => b?.texts ?? null,
  );
}

/** Every recitation's titles and lines for the Library search; null if it can't be loaded (titles still work). */
export function fetchSearchIndex(lang: Lang, fetchImpl?: typeof fetch): Promise<SearchIndex | null> {
  return cachedGet<SearchIndex | null>(`/v1/search-index?lang=${lang}`, has<SearchIndex>("entries"), () => null, fetchImpl);
}

/** One recitation text, shared per (id, lang, length) for the session. Null if it can't be loaded. */
export function fetchText(id: string, lang: Lang, length: Length, fetchImpl?: typeof fetch): Promise<TextResponse | null> {
  return cachedGet<TextResponse | null>(`/v1/texts/${encodeURIComponent(id)}?lang=${lang}&length=${length}`, has<TextResponse>("verses"), () => null, fetchImpl);
}

// ---- Yajnopavita dharana --------------------------------------------------------------

type YajnopavitaSamples = Record<Lang, { yajnopavita: YajnopavitaResponse; gayatri: GayatriResponse }>;
const yajnopavitaSamples = () => import("./sample-yajnopavita.json").then((m) => m.default as unknown as YajnopavitaSamples);

/** Dharana texts (book pp.38-45); falls back to the bundled copy. */
export function fetchYajnopavita(lang: Lang, fetchImpl?: typeof fetch): Promise<YajnopavitaResponse> {
  return cachedGet(`/v1/yajnopavita?lang=${lang}`, has<YajnopavitaResponse>("mantra"), () => yajnopavitaSamples().then((s) => s[lang].yajnopavita), fetchImpl);
}

/** Gayatri japa (book pp.15-16); falls back to the bundled copy. */
export function fetchGayatri(lang: Lang, fetchImpl?: typeof fetch): Promise<GayatriResponse> {
  return cachedGet(`/v1/gayatri?lang=${lang}`, has<GayatriResponse>("mantra"), () => yajnopavitaSamples().then((s) => s[lang].gayatri), fetchImpl);
}

// ---- Sandhyavandanam main part ----------------------------------------------------------

/**
 * Book steps 6-24 for one sandhya (book pp.9-25), shared per (time, lang, length).
 * Falls back to the bundled Long copy (loaded on demand: it's large) if the backend is down.
 */
export function fetchSandhya(time: SandhyaTime, lang: Lang, length: Length, fetchImpl?: typeof fetch): Promise<SandhyaResponse> {
  const sample = () => import("./sample-sandhya.json").then((m) => (m.default as unknown as Record<Lang, Record<SandhyaTime, SandhyaResponse>>)[lang][time]);
  return cachedGet(`/v1/sandhya?time=${time}&lang=${lang}&length=${length}`, has<SandhyaResponse>("steps"), sample, fetchImpl);
}
