/**
 * Slots the backend fills into the Sankalpam, in text order: the 8
 * Panchangam values, then (yajnopavita / pooja only) gotra and name.
 */
export const SLOTS = ["samvatsara", "ayana", "ritu", "masa", "paksha", "tithi", "vara", "nakshatra", "gotra", "name"] as const;
export type Slot = (typeof SLOTS)[number];

export interface Segment {
  text: string;
  slot?: Slot;
}

/**
 * Splits the Sankalpam into fixed wording and the values filled into it, so
 * the UI can highlight what changes. `values` should be the response's
 * `slots` (the exact strings inserted). Slots are matched in text order from a
 * moving cursor, so a value that also appears earlier in the fixed wording is
 * not mistaken for the slot. A value that can't be found is not highlighted.
 */
export function segmentSankalpam(text: string, values: Partial<Record<Slot, string>>): Segment[] {
  const out: Segment[] = [];
  let cursor = 0;
  for (const slot of SLOTS) {
    const value = values[slot];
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
