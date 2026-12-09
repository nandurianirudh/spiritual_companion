export type Phase = "puraka" | "kumbhaka" | "rechaka";

/** Classic 1:4:2 ratio (in : hold : out), in seconds, for a given base unit. */
export function phaseSeconds(phase: Phase, unit: number): number {
  return unit * (phase === "puraka" ? 1 : phase === "kumbhaka" ? 4 : 2);
}

/** How full the ring is at the END of a phase (0 empty, 1 full). */
export function ringTarget(phase: Phase | null): number {
  return phase === "puraka" || phase === "kumbhaka" ? 1 : 0;
}

export const PHASE_LABELS: Record<Phase, { en: string; te: string; verb: string; verbTe: string }> = {
  puraka: { en: "Pūraka", te: "పూరకం", verb: "Breathe in", verbTe: "శ్వాస లోపలికి" },
  kumbhaka: { en: "Kumbhaka", te: "కుంభకం", verb: "Hold", verbTe: "నిలపండి" },
  rechaka: { en: "Rēcaka", te: "రేచకం", verb: "Breathe out", verbTe: "శ్వాస బయటికి" },
};
