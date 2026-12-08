/** Patra guide logic: which vessel an offering's water comes from, for 5 or 2 patras. */
import type { PatraCount, PatraMove, UpacharaItem, Vessel } from "../api/client";
import type { Seating } from "../profile/profile";

export interface Move {
  source: string;
  target: "pratigraha" | "lord";
  /** 5 patras: rinse the uddharini in shuddhodakam after every spoon (not after abhishekam). */
  rinse: boolean;
  /** Uddharini spoons: padya 1, arghya 2, achamaniya (and shuddhachamaniya) 3, snaniya 1. */
  times: number;
}

/** The API tags the 5-patra vessel; with 2 patras every offering comes from pooja_jalam. */
export function moveFor(tag: PatraMove | null | undefined, count: PatraCount): Move | null {
  if (!tag) return null;
  const times = tag.times ?? 1;
  if (count === 2) return { source: "pooja_jalam", target: tag.target, rinse: false, times };
  return { source: tag.source, target: tag.target, rinse: tag.target === "pratigraha", times };
}

/** "2 ఉద్ధరిణులు" / "2 spoons". */
export function spoons(n: number, te: boolean): string {
  return te ? `${n} ${n === 1 ? "ఉద్ధరిణి" : "ఉద్ధరిణులు"}` : `${n} ${n === 1 ? "spoon" : "spoons"}`;
}

/** Timeline: from START, each spoon is a drop (DROP s) and, with a rinse, a rinse (RINSE s). */
export const START = 0.3;
export const DROP = 1.3;
export const RINSE = 1.1;

/** Seconds one spoon takes, including its rinse. */
export function spoonLength(move: Move): number {
  return DROP + (move.rinse ? RINSE : 0);
}

/** Indexes of the card's items that move water, in order. */
export function waterItems(items: UpacharaItem[]): number[] {
  return items.flatMap((it, i) => (it.type === "offering" && it.patra ? [i] : []));
}

export type Pos = Vessel["position"];

/** Diagram coordinates (viewBox 340 wide) for each position, per seating. */
export const GEOMETRY: Record<
  Seating,
  {
    lord: { x: number; y: number; w: number; h: number };
    prati: { cx: number; cy: number; rx: number; ry: number };
    plate: { x: number; y: number; w: number; h: number };
    at: Record<Exclude<Pos, "toward_lord">, [number, number]>;
    /** Where the rinse arrow starts (on the pratigraha's plate side). */
    rinseFrom: [number, number];
  }
> = {
  facing: {
    lord: { x: 110, y: 8, w: 120, h: 40 },
    prati: { cx: 170, cy: 80, rx: 62, ry: 16 },
    plate: { x: 60, y: 108, w: 220, h: 172 },
    at: { near_right: [228, 238], near_left: [112, 238], far_left: [112, 146], far_right: [228, 146], centre: [170, 192] },
    rinseFrom: [170, 98],
  },
  left: {
    lord: { x: 6, y: 112, w: 50, h: 128 },
    prati: { cx: 90, cy: 176, rx: 24, ry: 62 },
    plate: { x: 126, y: 92, w: 206, h: 188 },
    at: { near_right: [292, 240], near_left: [168, 240], far_left: [168, 136], far_right: [292, 136], centre: [230, 188] },
    rinseFrom: [116, 182],
  },
};
