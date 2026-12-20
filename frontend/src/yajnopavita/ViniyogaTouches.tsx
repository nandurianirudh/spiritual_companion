import { useState } from "react";
import type { Lang } from "../api/client";
import { BodyDiagram, type BodyPart } from "../guide/BodyDiagram";
import { Deck } from "../guide/Deck";
import { glue } from "../pooja/flow";
import { tx } from "../ui/i18n";

const TOUCH: Record<string, { te: string; en: string }> = {
  head: { te: "శిరస్సును స్పృశిస్తూ", en: "Touch the head" },
  nose: { te: "నాసికను స్పృశిస్తూ", en: "Touch the nose" },
  heart: { te: "హృదయమును స్పృశిస్తూ", en: "Touch the heart" },
};

type Line = { mantra: string; body_part?: string | null };

/** One card per touch: lines with no touch join the next touch line (or the last one, at the end). */
export function groupTouches(lines: Line[]): { part: string; mantras: string[] }[] {
  const out: { part: string; mantras: string[] }[] = [];
  let pending: string[] = [];
  for (const l of lines) {
    if (l.body_part) {
      out.push({ part: l.body_part, mantras: [...pending, l.mantra] });
      pending = [];
    } else pending.push(l.mantra);
  }
  if (pending.length && out.length) out[out.length - 1]!.mantras.push(...pending);
  return out;
}

/** Rishi / chandas / devata as a 3-step deck with the head/nose/heart diagram, like Pranayamam's viniyoga. */
export function ViniyogaTouches({ lines, lang }: { lines: Line[]; lang: Lang }) {
  const [index, setIndex] = useState(0);
  const cards = groupTouches(lines);
  const i = Math.min(index, cards.length - 1);
  const c = cards[i];
  if (!c) return null;
  return (
    <Deck count={cards.length} index={i} onIndex={setIndex} label={tx(lang, "వినియోగం", "Viniyoga")}>
      <p className="step-kind">
        {lang === "te" ? "వినియోగం" : "Viniyoga"} · {i + 1} / {cards.length}
      </p>
      <p className={`mantra verse-${lang}`} lang={lang === "te" ? "te" : "sa-Latn"}>
        {c.mantras.map((m, k) => (
          <span key={k}>
            {glue(m)}
            {k < c.mantras.length - 1 && <br />}
          </span>
        ))}
      </p>
      <p className="instruction" lang={lang === "te" ? "te" : undefined}>
        {TOUCH[c.part]?.[lang]}
      </p>
      <div className="guide-art">
        <BodyDiagram part={c.part as BodyPart} label={c.part} lang={lang} />
      </div>
    </Deck>
  );
}
