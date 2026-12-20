/** Reader preferences kept on this device: text size step, "keep screen on" and Vedic svara marks. */
import { useCallback, useSyncExternalStore } from "react";

export interface ReaderPrefs {
  /** Recitation text size step, an index into SCALES (0..3: అ− అ అ+ అ++). */
  size: number;
  awake: boolean;
  /** Show the svara marks the book prints on the Vedic texts (default on). */
  svaras: boolean;
}

const KEY = "saarathi.reader.v1";
const DEFAULT: ReaderPrefs = { size: 1, awake: true, svaras: true };
/**
 * One saved text size for every recitation (user decision 2026-12-17): set in
 * You > Settings, the అఅ button on Library texts, or the reader's A−/A+. It scales
 * only recitation text (CSS var --verse-scale), never menus or buttons.
 */
export const SCALES = [0.88, 1, 1.15, 1.35];
export const SIZE_LABELS = ["అ−", "అ", "అ+", "అ++"];
const SIZE_LABELS_EN = ["A−", "A", "A+", "A++"];
/** The four text-size steps, named in the script the app is shown in. */
export const sizeLabels = (lang: "te" | "en") => (lang === "te" ? SIZE_LABELS : SIZE_LABELS_EN);

export function parsePrefs(raw: string | null): ReaderPrefs {
  try {
    const v = raw ? (JSON.parse(raw) as Partial<ReaderPrefs>) : {};
    // The reader used to have 5 steps (0..4); a saved 4 becomes the largest step.
    const size = Number.isInteger(v.size) && v.size! >= 0 ? Math.min(v.size!, SCALES.length - 1) : DEFAULT.size;
    return {
      size,
      awake: typeof v.awake === "boolean" ? v.awake : DEFAULT.awake,
      svaras: typeof v.svaras === "boolean" ? v.svaras : DEFAULT.svaras,
    };
  } catch {
    return DEFAULT;
  }
}

const listeners = new Set<() => void>();
let rawCache: string | null | undefined;
let cache = DEFAULT;

function read(): ReaderPrefs {
  let raw: string | null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return cache;
  }
  if (raw !== rawCache) {
    rawCache = raw;
    cache = parsePrefs(raw);
  }
  return cache;
}

function write(p: ReaderPrefs) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    cache = p;
  }
  listeners.forEach((l) => l());
}

export function useReaderPrefs(): [ReaderPrefs, (p: ReaderPrefs) => void] {
  const prefs = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    read,
    () => DEFAULT,
  );
  return [prefs, useCallback(write, [])];
}
