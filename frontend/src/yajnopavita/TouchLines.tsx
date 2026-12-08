import type { Lang } from "../api/client";
import { glue } from "../pooja/flow";

const PLACE: Record<string, { te: string; en: string }> = {
  head: { te: "శిరస్సు", en: "head" },
  nose: { te: "నాసిక", en: "nose" },
  heart: { te: "హృదయము", en: "heart" },
};

/** Rishi/chandas/devata lines, each with the place to touch. */
export function TouchLines({ lines, lang }: { lines: { mantra: string; body_part?: string | null }[]; lang: Lang }) {
  return (
    <ul className="touch-lines">
      {lines.map((l, i) => {
        const place = l.body_part ? PLACE[l.body_part] : undefined;
        return (
          <li key={i}>
            <span className={`verse-${lang}`} lang={lang === "te" ? "te" : "sa-Latn"}>
              {glue(l.mantra)}
            </span>
            {place && (
              <span className="touch" lang={lang === "te" ? "te" : undefined}>
                {place[lang]}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
