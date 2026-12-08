/**
 * The user's profile, kept only in this browser (localStorage). Nothing is
 * sent anywhere except the fields a Sankalpam/Pravara request needs.
 * Clearing site data or switching phones loses it; sign-in sync can come later.
 */
import { useCallback, useSyncExternalStore } from "react";
import type { Lang } from "../api/client";
import { DEFAULT_PLACE, PLACES, type Place } from "../sankalpam/places";

export interface Profile {
  name: string;
  gotra: string;
  placeId: string;
  lang: Lang;
}

export const STORAGE_KEY = "saarathi.profile.v1";
export const EMPTY_PROFILE: Profile = { name: "", gotra: "", placeId: DEFAULT_PLACE.id, lang: "te" };

export function parseProfile(raw: string | null): Profile {
  if (!raw) return EMPTY_PROFILE;
  try {
    const v = JSON.parse(raw) as Partial<Profile>;
    return {
      name: typeof v.name === "string" ? v.name : "",
      gotra: typeof v.gotra === "string" ? v.gotra : "",
      placeId: PLACES.some((p) => p.id === v.placeId) ? v.placeId! : DEFAULT_PLACE.id,
      lang: v.lang === "en" ? "en" : "te",
    };
  } catch {
    return EMPTY_PROFILE;
  }
}

export function placeOf(p: Profile): Place {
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
