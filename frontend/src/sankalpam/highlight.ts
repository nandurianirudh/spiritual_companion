import type { Panchangam } from "../api/client";

/** The 8 Panchangam values the backend fills into the Sankalpam, in template order. */
export const SLOTS = ["samvatsara", "ayana", "ritu", "masa", "paksha", "tithi", "vara", "nakshatra"] as const;
export type Slot = (typeof SLOTS)[number];

export interface Segment {
  text: string;
  slot?: Slot;
}

/**
 * Splits the Sankalpam into fixed wording and the Panchangam values filled
 * into it, so the UI can highlight what changes day to day. Slots are matched
 * in template order from a moving cursor, so a value that also appears in the
 * fixed wording earlier is not mistaken for the slot. If a value can't be
 * found (template changed), it's simply not highlighted.
 */
export function segmentSankalpam(text: string, p: Pick<Panchangam, Slot>): Segment[] {
  const out: Segment[] = [];
  let cursor = 0;
  for (const slot of SLOTS) {
    const value = p[slot];
    if (!value) continue;
    const at = text.indexOf(value, cursor);
    if (at < 0) continue;
    if (at > cursor) out.push({ text: text.slice(cursor, at) });
    out.push({ text: value, slot });
    cursor = at + value.length;
  }
  if (cursor < text.length) out.push({ text: text.slice(cursor) });
  return out;
}
