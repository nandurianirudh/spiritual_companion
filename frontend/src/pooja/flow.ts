/**
 * Pure helpers for practice flows that end in the 16 upacharas.
 * A flow is a list of slots: preparation steps (saffron), then one slot per
 * upachara (maroon). The progress bar, Next/Back and "keep my place" all
 * work on slot indexes.
 */
import type { Length, UpacharaItem } from "../api/client";

export type Slot = { kind: "step"; step: string } | { kind: "upachara"; n: number };

export const UPACHARAS_STEP = "upacharas";

export function buildSlots(steps: string[], upacharaCount: number): Slot[] {
  const slots: Slot[] = [];
  for (const s of steps) {
    if (s === UPACHARAS_STEP) for (let n = 1; n <= upacharaCount; n++) slots.push({ kind: "upachara", n });
    else slots.push({ kind: "step", step: s });
  }
  return slots;
}

/** How many prep slots come before the upacharas, and how many upacharas. */
export function sections(slots: Slot[]): { prep: number; main: number } {
  const main = slots.filter((s) => s.kind === "upachara").length;
  return { prep: slots.length - main, main };
}

/** A text is recited by default unless it's Long-only and we're in Short. */
export function includedByDefault(item: UpacharaItem, length: Length): boolean {
  return !item.long_only || length === "long";
}

/** Text ids to recite for one group of items, honouring tick-box overrides (key = item index). */
export function selectedTexts(
  items: { item: UpacharaItem; index: number }[],
  length: Length,
  ticks: Record<number, boolean>,
  ashtottaram: string,
): string[] {
  return items
    .filter(({ item, index }) => ticks[index] ?? includedByDefault(item, length))
    .map(({ item }) => (item.type === "ashtottaram" ? ashtottaram : item.text_id!))
    .filter(Boolean);
}

/** Splits a card's items into runs: offerings stay single, consecutive texts form one group. */
export type Run = { kind: "offering"; item: UpacharaItem; index: number } | { kind: "texts"; items: { item: UpacharaItem; index: number }[] };

export function runs(items: UpacharaItem[]): Run[] {
  const out: Run[] = [];
  items.forEach((item, index) => {
    if (item.type === "offering") {
      out.push({ kind: "offering", item, index });
      return;
    }
    const last = out[out.length - 1];
    if (last?.kind === "texts") last.items.push({ item, index });
    else out.push({ kind: "texts", items: [{ item, index }] });
  });
  return out;
}

const PLACE_KEY = "saarathi.flow.";

/** Where the user was in a practice, so ⌂ and back keeps their place for this sitting. */
export function loadPlace(id: string): number {
  try {
    const v = Number(sessionStorage.getItem(PLACE_KEY + id));
    return Number.isInteger(v) && v >= 0 ? v : 0;
  } catch {
    return 0;
  }
}

export function savePlace(id: string, index: number): void {
  try {
    sessionStorage.setItem(PLACE_KEY + id, String(index));
  } catch {
    /* storage blocked: place is kept in memory only */
  }
}
