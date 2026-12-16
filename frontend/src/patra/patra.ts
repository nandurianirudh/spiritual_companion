/** Patra guide logic: which vessel an offering's water comes from, for 5 or 2 patras. */
import type { PatraCount, PatraMove, UpacharaItem, Vessel } from "../api/client";
import type { Seating } from "../profile/profile";

export interface Move {
  /** A vessel id, or "all": every vessel but the pratigraha, one after another (theertham, Stutimala p.41). */
  source: string;
  target: "pratigraha" | "lord";
  /** 5 patras: rinse the uddharini in shuddhodakam once, after the offering's spoons (not after abhishekam). */
  rinse: boolean;
  /** Uddharini spoons: arghya 1, padya 2, achamaniya (and shuddhachamaniya) 3, snaniya 1. */
  times: number;
}

/** The API tags the 5-patra vessel; with 2 patras every offering comes from pooja_jalam. */
export function moveFor(tag: PatraMove | null | undefined, count: PatraCount): Move | null {
  if (!tag) return null;
  const times = tag.times ?? 1;
  if (count === 2) return { source: "pooja_jalam", target: tag.target, rinse: false, times };
  const all = tag.source === "all";
  return { source: tag.source, target: tag.target, rinse: tag.target === "pratigraha" && !all, times };
}

/** "2 ఉద్ధరిణులు" / "2 spoons". */
export function spoons(n: number, te: boolean): string {
  return te ? `${n} ${n === 1 ? "ఉద్ధరిణి" : "ఉద్ధరిణులు"}` : `${n} ${n === 1 ? "spoon" : "spoons"}`;
}

/** Timeline: from START, each spoon is a drop (DROP s); with a rinse, one rinse (RINSE s) after the last. */
export const START = 0.3;
export const DROP = 1.3;
export const RINSE = 1.1;

/** The vessels a move pours from: one, or for "all" every vessel but the pratigraha, in layout order. */
export function sourcesOf(move: Move, vessels: Vessel[]): string[] {
  if (move.source !== "all") return [move.source];
  return vessels.filter((v) => v.id !== "pratigraha").map((v) => v.id);
}

/** When the rinse starts (after every spoon has been poured). */
export function rinseAt(move: Move): number {
  return START + move.times * DROP;
}

/** Indexes of the card's items that move water, in order. */
export function waterItems(items: UpacharaItem[]): number[] {
  return items.flatMap((it, i) => ((it.type === "offering" || it.type === "theertham") && it.patra ? [i] : []));
}

export type Pos = Vessel["position"];

type Pt = [number, number];

/**
 * Diagram coordinates (viewBox 340 wide) per seating. Positions are cells of the
 * book's 3x3 grid named as seen facing the Lord (`rituals/patra/data.py`);
 * "left" seating (the book's: you sit at the Lord's right) is the same layout
 * turned a quarter so the Lord is on your left.
 */
export const GEOMETRY: Record<
  Seating,
  {
    lord: { x: number; y: number; w: number; h: number };
    plate: { x: number; y: number; w: number; h: number };
    at: Record<Pos, Pt>;
    /** Where an abhishekam arrow ends (the Lord's edge facing the plate). */
    lordEdge: Pt;
  }
> = {
  facing: {
    lord: { x: 125, y: 6, w: 90, h: 36 },
    plate: { x: 40, y: 54, w: 260, h: 244 },
    at: { lord_side: [170, 94], left: [96, 174], centre: [170, 174], right: [244, 174], your_side: [170, 254], your_side_right: [244, 254] },
    lordEdge: [170, 44],
  },
  left: {
    lord: { x: 4, y: 110, w: 44, h: 128 },
    plate: { x: 58, y: 54, w: 278, h: 244 },
    at: { lord_side: [116, 174], left: [198, 254], centre: [198, 174], right: [198, 94], your_side: [280, 174], your_side_right: [280, 94] },
    lordEdge: [50, 174],
  },
};

/** A gently curved arrow from a's rim to b's rim (r = cup radius; bend > 0 bows to the right of a->b). */
export function arc(a: Pt, b: Pt, r: number, rEnd: number, bend = 0.18): string {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const len = Math.hypot(dx, dy) || 1;
  const [ux, uy] = [dx / len, dy / len];
  const s: Pt = [a[0] + ux * r, a[1] + uy * r];
  const e: Pt = [b[0] - ux * rEnd, b[1] - uy * rEnd];
  const c: Pt = [(s[0] + e[0]) / 2 - uy * len * bend, (s[1] + e[1]) / 2 + ux * len * bend];
  const f = (n: number) => Math.round(n * 10) / 10;
  return `M${f(s[0])} ${f(s[1])} Q ${f(c[0])} ${f(c[1])}, ${f(e[0])} ${f(e[1])}`;
}
