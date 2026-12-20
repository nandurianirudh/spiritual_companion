/**
 * The user's profile, kept only in this browser (localStorage). Nothing is
 * sent anywhere except the fields a Sankalpam/Pravara request needs.
 * Clearing site data or switching phones loses it; sign-in sync can come later.
 */
import { useCallback, useSyncExternalStore } from "react";
import type { Lang } from "../api/client";
import { DEFAULT_PLACE, DEFAULT_TZ, PLACES, validTz, type Place } from "../sankalpam/places";

export type Theme = "system" | "light" | "dark";
export type Length = "short" | "long";
export type Seating = "facing" | "left";

export interface Profile {
  name: string;
  gotra: string;
  placeId: string;
  lang: Lang;
  /** Header ☀/☾ pill; "system" follows the device until the user picks one. */
  theme: Theme;
  /** Header Short/Long pill: default length of recitations (mangalam, mantrapushpam...). */
  length: Length;
  /** Ashtottaram recited at Pushpam in Long mode (a `/v1/texts` id). */
  ashtottaram: string;
  /** Pooja vessels: 5 (panchapatra + pratigraha) or 2 (pooja water + pratigraha). */
  patras: 5 | 2;
  /** Where the Lord is: in front of you, or on your left. Only changes the drawing. */
  seating: Seating;
  /** Show the patra diagram and chips on the upachara cards. */
  patraGuide: boolean;
  /** Yajnopavitas worn (book p.43): 1 brahmachari, 2 grihastha, 3 with uttariya. */
  threads: Threads;
  /** Time zone for every date and time on screen; India (IST) unless changed in Settings. */
  tz: string;
  /** "Use my location" in Profile: kept only here, used when placeId is HERE_ID. */
  here?: { lat: number; lng: number; tz: string };
}

export const HERE_ID = "here";
const isCoord = (n: unknown, max: number): n is number => typeof n === "number" && Number.isFinite(n) && Math.abs(n) <= max;

export type Threads = 1 | 2 | 3;

export const DEFAULT_ASHTOTTARAM = "krishna_ashtottaram";

export const STORAGE_KEY = "saarathi.profile.v1";
export const EMPTY_PROFILE: Profile = {
  name: "",
  gotra: "",
  placeId: DEFAULT_PLACE.id,
  lang: "en", // first visit opens in English (user decision 2026-12-19); a saved choice stays
  theme: "system",
  length: "short",
  ashtottaram: DEFAULT_ASHTOTTARAM,
  patras: 5,
  seating: "facing",
  patraGuide: true,
  threads: 2,
  tz: DEFAULT_TZ,
};

export function parseProfile(raw: string | null): Profile {
  if (!raw) return EMPTY_PROFILE;
  try {
    const v = JSON.parse(raw) as Partial<Profile>;
    const h = v.here;
    const here = h && isCoord(h.lat, 90) && isCoord(h.lng, 180) && validTz(h.tz) ? { lat: h.lat, lng: h.lng, tz: h.tz } : undefined;
    return {
      name: typeof v.name === "string" ? v.name : "",
      gotra: typeof v.gotra === "string" ? v.gotra : "",
      placeId: PLACES.some((p) => p.id === v.placeId) || (v.placeId === HERE_ID && here) ? v.placeId! : DEFAULT_PLACE.id,
      ...(here ? { here } : {}),
      lang: v.lang === "te" ? "te" : "en",
      theme: v.theme === "light" || v.theme === "dark" ? v.theme : "system",
      length: v.length === "long" ? "long" : "short",
      ashtottaram: typeof v.ashtottaram === "string" && /^[a-z_]+$/.test(v.ashtottaram) ? v.ashtottaram : DEFAULT_ASHTOTTARAM,
      patras: v.patras === 2 ? 2 : 5,
      seating: v.seating === "left" ? "left" : "facing",
      patraGuide: v.patraGuide !== false,
      threads: v.threads === 1 || v.threads === 3 ? v.threads : 2,
      tz: validTz(v.tz) ? v.tz : DEFAULT_TZ,
    };
  } catch {
    return EMPTY_PROFILE;
  }
}

export function placeOf(p: Profile): Place {
  if (p.placeId === HERE_ID && p.here) return { id: HERE_ID, city: "My location", te: "నా స్థానం", ...p.here };
  return PLACES.find((x) => x.id === p.placeId) ?? DEFAULT_PLACE;
}

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cached: Profile = EMPTY_PROFILE;

function read(): Profile {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    /* storage blocked (private mode): fall back to defaults */
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = parseProfile(raw);
  }
  return cached;
}

export function saveProfile(p: Profile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    /* storage blocked: keep going in memory */
    cachedRaw = JSON.stringify(p);
    cached = p;
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => e.key === STORAGE_KEY && l();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProfile(): [Profile, (p: Profile) => void] {
  const profile = useSyncExternalStore(subscribe, read, () => EMPTY_PROFILE);
  return [profile, useCallback(saveProfile, [])];
}
