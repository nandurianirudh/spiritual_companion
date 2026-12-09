import type { Purpose } from "../api/client";

/** Which sandhya fits the clock: before 11:00 morning, before 15:00 midday, else evening. User can override. */
export function sandhyaForTime(hhmm: string): Purpose {
  const h = Number(hhmm.slice(0, 2));
  if (h < 11) return "sandhya_pratah";
  if (h < 15) return "sandhya_madhyahnika";
  return "sandhya_sayam";
}

export const PURPOSE_LABELS: Record<Purpose, { en: string; te: string }> = {
  sandhya_pratah: { en: "Morning (prātaḥ)", te: "ప్రాతః సంధ్య" },
  sandhya_madhyahnika: { en: "Midday (mādhyāhnika)", te: "మాధ్యాహ్నికం" },
  sandhya_sayam: { en: "Evening (sāyaṁ)", te: "సాయం సంధ్య" },
  yajnopavita: { en: "Yajnopavita dharana", te: "యజ్ఞోపవీత ధారణ" },
  pooja: { en: "Shodashopachara pooja", te: "షోడశోపచార పూజ" },
};
