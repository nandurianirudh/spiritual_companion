/**
 * Where you stopped reading a Library text (user-approved 2026-12-09): one verse
 * index per text, script and length, kept only on this device. Finishing a text
 * forgets its place, so the next read starts from verse 1.
 */
import type { Lang, Length } from "../api/client";

const KEY = "saarathi.libplace.v1";

type Places = Record<string, number>;

const placeKey = (id: string, lang: Lang, length: Length) => `${id}|${lang}|${length}`;

function readAll(): Places {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "{}") as unknown;
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Places) : {};
  } catch {
    return {};
  }
}

function writeAll(p: Places) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // Private mode or full storage: the place just isn't remembered.
  }
}

/** The saved verse (0-based), or 0 if none. */
export function getPlace(id: string, lang: Lang, length: Length): number {
  const v = readAll()[placeKey(id, lang, length)];
  return Number.isInteger(v) && v! > 0 ? v! : 0;
}

/** Saves the verse; 0 (or a finished text) clears it. */
export function setPlace(id: string, lang: Lang, length: Length, verse: number) {
  const all = readAll();
  const k = placeKey(id, lang, length);
  if (verse > 0) all[k] = verse;
  else delete all[k];
  writeAll(all);
}
