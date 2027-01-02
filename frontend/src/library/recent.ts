/**
 * Library items opened lately, newest first, shown when the empty search box is tapped
 * (user decision 2027-01-01). Kept only on this device.
 */
const KEY = "saarathi.librecent.v1";
const MAX = 5;

/** A text id, or "step:<id>" for a building block. */
export function getRecent(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]") as unknown;
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, MAX) : [];
  } catch {
    return [];
  }
}

export function addRecent(key: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify([key, ...getRecent().filter((k) => k !== key)].slice(0, MAX)));
  } catch {
    // Private mode or full storage: the list just isn't kept.
  }
}
