import { useState } from "react";
import type { Lang, Panchangam } from "../api/client";
import { segmentSankalpam, type Slot } from "./highlight";

const SLOT_LABELS: Record<Slot, string> = {
  samvatsara: "Year (samvatsara)",
  ayana: "Half-year (ayana)",
  ritu: "Season (ritu)",
  masa: "Month (masa)",
  paksha: "Fortnight (paksha)",
  tithi: "Lunar day (tithi)",
  vara: "Weekday (vara)",
  nakshatra: "Star (nakshatra)",
};

export function SankalpamText({ text, panchangam, lang }: { text: string; panchangam: Panchangam; lang: Lang }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked; the text is still selectable */
    }
  };

  return (
    <figure className="sankalpam">
      <blockquote lang={lang === "te" ? "te" : "sa-Latn"} className={`verse verse-${lang}`}>
        {segmentSankalpam(text, panchangam).map((s, i) =>
          s.slot ? (
            <mark key={i} title={SLOT_LABELS[s.slot]}>
              {s.text}
            </mark>
          ) : (
            <span key={i}>{s.text}</span>
          ),
        )}
      </blockquote>
      <figcaption>
        <span className="legend">
          <mark>Highlighted</mark> words come from today's Panchangam.
        </span>
        <button type="button" className="secondary" onClick={copy}>
          {copied ? "Copied" : "Copy text"}
        </button>
      </figcaption>
    </figure>
  );
}
