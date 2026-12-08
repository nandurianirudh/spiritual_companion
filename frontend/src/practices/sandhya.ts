import type { Purpose } from "../api/client";

/** Which sandhya fits the clock: before 11:00 morning, before 15:00 midday, else evening. User can override. */
export function sandhyaForTime(hhmm: string): Purpose {
  const h = Number(hhmm.slice(0, 2));
  if (h < 11) return "sandhya_pratah";
  if (h < 15) return "sandhya_madhyahnika";
  return "sandhya_sayam";
}

export const PURPOSE_LABELS: Record<Purpose, string> = {
  sandhya_pratah: "Morning (prātaḥ)",
  sandhya_madhyahnika: "Midday (mādhyāhnika)",
  sandhya_sayam: "Evening (sāyaṁ)",
  yajnopavita: "Yajnopavita dharana",
  pooja: "Shodashopachara pooja",
};
