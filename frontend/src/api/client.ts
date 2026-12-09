/**
 * The only module that talks to the backend. Every `/v1` call goes through
 * here, typed by `schema.ts` (generated from the backend's OpenAPI schema).
 *
 * If the backend can't be reached (offline, not deployed, 5xx, timeout), we
 * fall back to a bundled sample response and say so in the UI, so the app is
 * always demo-able. A 400 is the user's input, not an outage: that is surfaced
 * as an error, never papered over with sample data.
 */
import type { components } from "./schema";
import gotrasSample from "./sample-gotras.json";
import practicesSample from "./sample-practices.json";
import poojaSample from "./sample-pooja.json";
import yajnopavitaSample from "./sample-yajnopavita.json";
import sample from "./sample-sankalpam.json";

export type Lang = "te" | "en";
export type Panchangam = components["schemas"]["Panchangam"];
export type SankalpamResponse = components["schemas"]["SankalpamResponse"];

export type Purpose = "sandhya_pratah" | "sandhya_madhyahnika" | "sandhya_sayam" | "yajnopavita" | "pooja";

export interface SankalpamQuery {
  lang: Lang;
  purpose?: Purpose; // backend default: sandhya_pratah
  name?: string; // used by yajnopavita / pooja only
  gotra?: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  lat: number;
  lng: number;
  city: string;
  tz: string;
}

export type SankalpamResult =
  | { kind: "live"; data: SankalpamResponse }
  | { kind: "sample"; data: SankalpamResponse; reason: string }
  | { kind: "error"; message: string };

const API_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");
const FORCE_SAMPLE = import.meta.env.VITE_USE_SAMPLE === "1";
const TIMEOUT_MS = 15_000;

const SAMPLES = sample as Record<Lang, SankalpamResponse>;

export function sampleSankalpam(lang: Lang): SankalpamResponse {
  return SAMPLES[lang];
}

export function buildSankalpamUrl(q: SankalpamQuery, base = API_URL): string {
  const params = new URLSearchParams({
    lang: q.lang,
    date: q.date,
    time: q.time,
    lat: q.lat.toFixed(4),
    lng: q.lng.toFixed(4),
    city: q.city,
    tz: q.tz,
  });
  if (q.purpose) params.set("purpose", q.purpose);
  if (q.name?.trim()) params.set("name", q.name.trim());
  if (q.gotra?.trim()) params.set("gotra", q.gotra.trim());
  return `${base}/v1/sankalpam?${params}`;
}

function isSankalpamResponse(x: unknown): x is SankalpamResponse {
  if (typeof x !== "object" || x === null) return false;
  const r = x as Record<string, unknown>;
  return typeof r.sankalpam === "string" && typeof r.panchangam === "object" && r.panchangam !== null;
}

export async function fetchSankalpam(
  q: SankalpamQuery,
  { signal, fetchImpl = fetch }: { signal?: AbortSignal; fetchImpl?: typeof fetch } = {},
): Promise<SankalpamResult> {
  const fallback = (reason: string): SankalpamResult => ({
    kind: "sample",
    data: sampleSankalpam(q.lang),
    reason,
  });
  if (FORCE_SAMPLE) return fallback("This preview runs without the live Panchangam service.");

  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;

  let res: Response;
  try {
    res = await fetchImpl(buildSankalpamUrl(q), {
      signal: combined,
      headers: { Accept: "application/json" },
    });
  } catch (e) {
    if (signal?.aborted) throw e; // caller cancelled; not an outage
    return fallback("The Panchangam service couldn't be reached.");
  }

  if (res.status === 400) {
    const body: unknown = await res.json().catch(() => null);
    const detail =
      body && typeof body === "object" && typeof (body as { detail?: unknown }).detail === "string"
        ? (body as { detail: string }).detail
        : "Please check the date, time and place.";
    return { kind: "error", message: detail };
  }

  if (!res.ok) return fallback(`The Panchangam service returned an error (${res.status}).`);

  const body: unknown = await res.json().catch(() => null);
  if (!isSankalpamResponse(body)) return fallback("The Panchangam service sent an unexpected response.");
  return { kind: "live", data: body };
}

// ---- Practices, fixed texts, pravara --------------------------------------

export type Practice = components["schemas"]["Practice"];

const PRACTICE_SAMPLES = practicesSample as Record<Lang, { practices: Practice[] }>;

async function getJson(path: string, fetchImpl: typeof fetch = fetch): Promise<{ ok: true; body: unknown } | { ok: false; status: number }> {
  try {
    const res = await fetchImpl(`${API_URL}${path}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return { ok: false, status: res.status };
    return { ok: true, body: await res.json() };
  } catch {
    return { ok: false, status: 0 };
  }
}

/** Practices list; falls back to the bundled copy so Today always renders. */
export async function fetchPractices(lang: Lang, fetchImpl: typeof fetch = fetch): Promise<Practice[]> {
  if (FORCE_SAMPLE) return PRACTICE_SAMPLES[lang].practices;
  const r = await getJson(`/v1/practices?lang=${lang}`, fetchImpl);
  const list = r.ok ? (r.body as { practices?: Practice[] }).practices : undefined;
  return Array.isArray(list) ? list : PRACTICE_SAMPLES[lang].practices;
}

export type PravaraResult = { kind: "ok"; text: string } | { kind: "error"; message: string };

export async function fetchPravara(
  q: { lang: Lang; gotra: string; name?: string },
  fetchImpl: typeof fetch = fetch,
): Promise<PravaraResult> {
  const params = new URLSearchParams({ lang: q.lang, gotra: q.gotra });
  if (q.name?.trim()) params.set("name", q.name.trim());
  const r = await getJson(`/v1/pravara?${params}`, fetchImpl);
  if (r.ok && typeof (r.body as { pravara?: unknown }).pravara === "string") {
    return { kind: "ok", text: (r.body as { pravara: string }).pravara };
  }
  if (!r.ok && r.status === 400) return { kind: "error", message: "No pravara data for this gotra yet. Pick one from the list in Profile." };
  return { kind: "error", message: "Couldn't reach the service. Try again." };
}

export type Gotra = components["schemas"]["Gotra"];

/** Gotras with pravara data; falls back to the bundled copy so Profile always has the list. */
export async function fetchGotras(fetchImpl: typeof fetch = fetch): Promise<Gotra[]> {
  const fallback = (gotrasSample as { gotras: Gotra[] }).gotras;
  if (FORCE_SAMPLE) return fallback;
  const r = await getJson("/v1/gotras", fetchImpl);
  const list = r.ok ? (r.body as { gotras?: Gotra[] }).gotras : undefined;
  return Array.isArray(list) && list.length ? list : fallback;
}

export type AchamanamResponse = components["schemas"]["AchamanamResponse"];
export type PranayamamResponse = components["schemas"]["PranayamamResponse"];

export async function fetchGuide<T extends "achamanam" | "pranayamam">(
  step: T,
  lang: Lang,
  fetchImpl: typeof fetch = fetch,
): Promise<(T extends "achamanam" ? AchamanamResponse : PranayamamResponse) | null> {
  const r = await getJson(`/v1/${step}?lang=${lang}`, fetchImpl);
  if (!r.ok || typeof r.body !== "object" || r.body === null || !("steps" in r.body)) return null;
  return r.body as T extends "achamanam" ? AchamanamResponse : PranayamamResponse;
}

// ---- Pooja: shuddhi, the 16 upacharas, recitation texts --------------------

export type ShuddhiResponse = components["schemas"]["ShuddhiResponse"];
export type UpacharasResponse = components["schemas"]["UpacharasResponse"];
export type Upachara = components["schemas"]["Upachara"];
export type UpacharaItem = components["schemas"]["UpacharaItem"];
export type TextInfo = components["schemas"]["TextInfo"];
export type TextResponse = components["schemas"]["TextResponse"];
export type Length = "short" | "long";
export type PatraResponse = components["schemas"]["PatraResponse"];
export type Vessel = components["schemas"]["Vessel"];
export type PatraMove = components["schemas"]["PatraMove"];
export type PatraCount = 5 | 2;

const POOJA_SAMPLES = poojaSample as unknown as Record<
  Lang,
  { upacharas: UpacharasResponse; shuddhi: ShuddhiResponse; patra: Record<"5" | "2", PatraResponse> }
>;

const patraCache = new Map<string, Promise<PatraResponse>>();

/** Vessel layout for the pooja setup step (5 or 2 patras); falls back to the bundled copy. */
export function fetchPatra(count: PatraCount, lang: Lang, fetchImpl: typeof fetch = fetch): Promise<PatraResponse> {
  const sample = POOJA_SAMPLES[lang].patra[String(count) as "5" | "2"];
  if (FORCE_SAMPLE) return Promise.resolve(sample);
  const key = `${count}|${lang}`;
  const hit = patraCache.get(key);
  if (hit) return hit;
  const p = getJson(`/v1/patra?lang=${lang}&count=${count}`, fetchImpl).then((r) => {
    const body = r.ok ? (r.body as PatraResponse) : undefined;
    return body && Array.isArray(body.vessels) ? body : sample;
  });
  patraCache.set(key, p);
  return p;
}

/** The 16 upacharas; falls back to the bundled copy so the pooja flow always renders. */
export async function fetchUpacharas(lang: Lang, fetchImpl: typeof fetch = fetch): Promise<UpacharasResponse> {
  if (FORCE_SAMPLE) return POOJA_SAMPLES[lang].upacharas;
  const r = await getJson(`/v1/upacharas?lang=${lang}`, fetchImpl);
  const body = r.ok ? (r.body as UpacharasResponse) : undefined;
  return body && Array.isArray(body.upacharas) ? body : POOJA_SAMPLES[lang].upacharas;
}

export async function fetchShuddhi(lang: Lang, fetchImpl: typeof fetch = fetch): Promise<ShuddhiResponse> {
  if (FORCE_SAMPLE) return POOJA_SAMPLES[lang].shuddhi;
  const r = await getJson(`/v1/shuddhi?lang=${lang}`, fetchImpl);
  const body = r.ok ? (r.body as ShuddhiResponse) : undefined;
  return body && Array.isArray(body.steps) ? body : POOJA_SAMPLES[lang].shuddhi;
}

export async function fetchTexts(lang: Lang, fetchImpl: typeof fetch = fetch): Promise<TextInfo[] | null> {
  const r = await getJson(`/v1/texts?lang=${lang}`, fetchImpl);
  const list = r.ok ? (r.body as { texts?: TextInfo[] }).texts : undefined;
  return Array.isArray(list) ? list : null;
}

const textCache = new Map<string, Promise<TextResponse | null>>();

/** One recitation text, cached per (id, lang, length) for the session. Null if it can't be loaded. */
export function fetchText(id: string, lang: Lang, length: Length, fetchImpl: typeof fetch = fetch): Promise<TextResponse | null> {
  const key = `${id}|${lang}|${length}`;
  const hit = textCache.get(key);
  if (hit) return hit;
  const p = getJson(`/v1/texts/${encodeURIComponent(id)}?lang=${lang}&length=${length}`, fetchImpl).then((r) => {
    const body = r.ok ? (r.body as TextResponse) : null;
    if (!body || !Array.isArray(body.verses)) {
      textCache.delete(key);
      return null;
    }
    return body;
  });
  textCache.set(key, p);
  return p;
}

// ---- Yajnopavita dharana ------------------------------------------------------

export type YajnopavitaResponse = components["schemas"]["YajnopavitaResponse"];
export type GayatriResponse = components["schemas"]["GayatriResponse"];

const YAJNOPAVITA_SAMPLES = yajnopavitaSample as unknown as Record<Lang, { yajnopavita: YajnopavitaResponse; gayatri: GayatriResponse }>;
const dharanaCache = new Map<string, Promise<unknown>>();

function cachedWithSample<T>(path: string, ok: (b: T) => boolean, sample: T, fetchImpl: typeof fetch): Promise<T> {
  if (FORCE_SAMPLE) return Promise.resolve(sample);
  const hit = dharanaCache.get(path) as Promise<T> | undefined;
  if (hit) return hit;
  const p = getJson(path, fetchImpl).then((r) => (r.ok && ok(r.body as T) ? (r.body as T) : sample));
  dharanaCache.set(path, p);
  return p;
}

/** Dharana texts (book pp.38-45); falls back to the bundled copy. */
export function fetchYajnopavita(lang: Lang, fetchImpl: typeof fetch = fetch): Promise<YajnopavitaResponse> {
  return cachedWithSample(`/v1/yajnopavita?lang=${lang}`, (b) => Array.isArray(b?.mantra), YAJNOPAVITA_SAMPLES[lang].yajnopavita, fetchImpl);
}

/** Gayatri japa (book pp.15-16); falls back to the bundled copy. */
export function fetchGayatri(lang: Lang, fetchImpl: typeof fetch = fetch): Promise<GayatriResponse> {
  return cachedWithSample(`/v1/gayatri?lang=${lang}`, (b) => Array.isArray(b?.mantra), YAJNOPAVITA_SAMPLES[lang].gayatri, fetchImpl);
}

// ---- Sandhyavandanam main part ------------------------------------------------

export type SandhyaResponse = components["schemas"]["SandhyaResponse"];
export type SandhyaStep = components["schemas"]["SandhyaStep"];
export type SandhyaLine = components["schemas"]["SandhyaLine"];
export type SandhyaTime = "pratah" | "madhyahnika" | "sayam";

const sandhyaCache = new Map<string, Promise<SandhyaResponse>>();

/**
 * Book steps 6-24 for one sandhya (book pp.9-25), cached per (time, lang, length).
 * Falls back to the bundled Long copy (loaded on demand: it's large) if the backend is down.
 */
export function fetchSandhya(time: SandhyaTime, lang: Lang, length: Length, fetchImpl: typeof fetch = fetch): Promise<SandhyaResponse> {
  const path = `/v1/sandhya?time=${time}&lang=${lang}&length=${length}`;
  const hit = sandhyaCache.get(path);
  if (hit) return hit;
  const sample = () =>
    import("./sample-sandhya.json").then((m) => (m.default as unknown as Record<Lang, Record<SandhyaTime, SandhyaResponse>>)[lang][time]);
  const p = FORCE_SAMPLE
    ? sample()
    : getJson(path, fetchImpl).then((r) =>
        r.ok && Array.isArray((r.body as SandhyaResponse)?.steps) ? (r.body as SandhyaResponse) : sample(),
      );
  sandhyaCache.set(path, p);
  return p;
}
