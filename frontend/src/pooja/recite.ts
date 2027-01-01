import type { SandhyaLine, TextResponse } from "../api/client";

/**
 * What the recitation box and the read-along reader show: one or more texts,
 * each a list of verses. A verse may carry stage directions (with a diagram)
 * that come before its lines, as the noon upasthanam's sun mudra does.
 */
export interface ReadNote {
  text: string;
  diagram?: string | null;
}
export interface ReadVerse {
  lines: string[];
  notes?: ReadNote[];
  /** Not in the book: shows the "for review" tag. */
  review?: boolean;
  /** Recite it this many times (the book says twice for the sattumurai pasurams). */
  repeat?: number;
}
export interface ReadText {
  title: string;
  source?: string;
  /** The verses carry Vedic svara marks (the reader offers to hide them). */
  hasSvara?: boolean;
  /** A sankirtana: verse 0 is the pallavi, sung again after every charanam (the reader pins it on top). */
  pallavi?: boolean;
  verses: ReadVerse[];
}

export type Status = "todo" | "done" | "skipped";

/** Where the reader is: which text, which verse, and each text's status. */
export interface ReadPlace {
  text: number;
  verse: number;
  status: Status[];
}

export const startPlace = (n: number): ReadPlace => ({ text: 0, verse: 0, status: Array<Status>(n).fill("todo") });

/** The book's "back to the pallavi" cue closing a sankirtana's verse: ॥నారాయణ॥ or ||nārāyaṇa||. */
const PALLAVI_CUE = /^(॥|\|\|)[^॥|]+(॥|\|\|)$/;

export function fromTextResponse(t: TextResponse): ReadText {
  const pallavi = t.kind === "sankirtana";
  return {
    title: t.title,
    source: t.source,
    hasSvara: t.has_svara,
    ...(pallavi ? { pallavi } : {}),
    verses: t.verses.map((all, i) => {
      // The reader shows the pallavi itself, so the cue to return to it is not needed there.
      const lines = pallavi ? all.filter((l) => !PALLAVI_CUE.test(l)) : all;
      const notes = t.notes?.[i] ?? [];
      const repeat = t.repeats?.[i] ?? 1;
      return { lines, ...(notes.length ? { notes } : {}), ...(repeat > 1 ? { repeat } : {}) };
    }),
  };
}

/** A Sandhyavandanam step's hymn: instruction lines become notes on the verse they lead into. */
export function fromHymn(title: string, hymn: SandhyaLine[][], source?: string): ReadText {
  return {
    title,
    source,
    verses: hymn.map((v) => {
      const notes = v.filter((l) => l.kind === "instruction").map((l) => ({ text: l.text, diagram: l.diagram }));
      const mantras = v.filter((l) => l.kind !== "instruction");
      return {
        lines: mantras.map((l) => l.text),
        ...(notes.length ? { notes } : {}),
        ...(mantras.some((l) => l.review) ? { review: true } : {}),
      };
    }),
  };
}

/**
 * The verse to open the reader at: the first one whose bottom is below the
 * top of the box (the one you were reading). `bottoms` are the verses'
 * bottom offsets inside the scroll box, in reading order.
 */
export function firstVisible(bottoms: number[], scrollTop: number): number {
  const i = bottoms.findIndex((b) => b > scrollTop + 8);
  return i < 0 ? Math.max(0, bottoms.length - 1) : i;
}

/**
 * Vedic svara marks: Telugu anudatta U+0952, svarita U+0951, dirgha svarita U+1CDA,
 * and their IAST look-alikes U+0331, U+030D, U+030E (the API's en side).
 */
const SVARA = /[\u0951\u0952\u1CDA\u0331\u030D\u030E]/g;
export const stripSvara = (s: string): string => s.replace(SVARA, "");
