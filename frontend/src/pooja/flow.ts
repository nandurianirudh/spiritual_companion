/**
 * Pure helpers for practice flows that end in the 16 upacharas.
 * A flow is a list of slots: preparation steps (saffron), then one slot per
 * upachara (maroon). The progress bar, Next/Back and "keep my place" all
 * work on slot indexes.
 */
import type { Length, SandhyaStep, UpacharaItem } from "../api/client";

export type Slot =
  | { kind: "step"; step: string; main?: boolean; thread?: number }
  | { kind: "upachara"; n: number }
  /** One Sandhyavandanam step (book steps 6-24); `step` is from `/v1/sandhya`. */
  | { kind: "sandhya"; step: SandhyaStep; main: boolean };

export const UPACHARAS_STEP = "upacharas";
/** Expands per thread into dharana -> achamanam -> Gayatri, then removing the old thread. */
export const YAJNOPAVITA_STEP = "yajnopavita";
/** Practice steps that expand into the maroon (main) part of the progress bar. */
/** Expands into the Sandhyavandanam steps after the Sankalpam (`/v1/sandhya`). */
export const SANDHYA_STEP = "sandhya";
export const MAIN_STEPS = [UPACHARAS_STEP, YAJNOPAVITA_STEP, SANDHYA_STEP];

export function buildSlots(steps: string[], upacharaCount: number, threads = 1, sandhya: SandhyaStep[] = []): Slot[] {
  const slots: Slot[] = [];
  for (const s of steps) {
    if (s === UPACHARAS_STEP) for (let n = 1; n <= upacharaCount; n++) slots.push({ kind: "upachara", n });
    else if (s === YAJNOPAVITA_STEP) {
      for (let thread = 1; thread <= threads; thread++)
        for (const step of ["dharana", "achamanam", "gayatri"]) slots.push({ kind: "step", step, main: true, thread });
      slots.push({ kind: "step", step: "remove_old", main: true });
    } else if (s === SANDHYA_STEP) {
      // Its own preparation steps stay saffron; Gayatri and upasthanam are the main part.
      for (const step of sandhya) slots.push({ kind: "sandhya", step, main: step.segment !== "preparation" });
    } else slots.push({ kind: "step", step: s });
  }
  return slots;
}

/** How many prep slots come before the main part (upacharas / dharana), and how many main slots. */
export function sections(slots: Slot[]): { prep: number; main: number } {
  const main = slots.filter((s) => s.kind === "upachara" || s.main).length;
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

/** Splits a card's items into runs: offerings (and the theertham pour) stay single, consecutive texts form one group. */
export type Run =
  | { kind: "offering"; item: UpacharaItem; index: number }
  | { kind: "theertham"; item: UpacharaItem; index: number }
  | { kind: "texts"; items: { item: UpacharaItem; index: number }[] };

export function runs(items: UpacharaItem[]): Run[] {
  const out: Run[] = [];
  items.forEach((item, index) => {
    if (item.type === "offering" || item.type === "theertham") {
      out.push(item.type === "offering" ? { kind: "offering", item, index } : { kind: "theertham", item, index });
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

/**
 * Whether to print the సమస్త పరివార… formula before an offering (user decision 2026-12-08):
 * Long = before every formula offering, as in the book. Short = once at the very start
 * (first formula offering of card 1) and on the last card; skipped on the cards between.
 */
export function showFormula(length: Length, n: number, total: number, formulaOrdinal: number): boolean {
  if (length === "long") return true;
  if (n === total) return true;
  return n === 1 && formulaOrdinal === 0;
}

/** Keeps ।, ॥ (and their IAST | ||) and ! on the same line as the word before them. */
export function glue(line: string): string {
  return line.replace(/ +(?=[।॥|!])/g, " ");
}
