import { useState } from "react";
import type { Lang } from "../api/client";
import { tx } from "../ui/i18n";
import { segmentSankalpam, type Slot } from "./highlight";

const SLOT_LABELS: Record<Slot, { en: string; te: string }> = {
  samvatsara: { en: "Year (samvatsara)", te: "సంవత్సరం" },
  ayana: { en: "Half-year (ayana)", te: "అయనం" },
  ritu: { en: "Season (ritu)", te: "ఋతువు" },
  masa: { en: "Month (masa)", te: "మాసం" },
  paksha: { en: "Fortnight (paksha)", te: "పక్షం" },
  tithi: { en: "Lunar day (tithi)", te: "తిథి" },
  vara: { en: "Weekday (vara)", te: "వారం" },
  nakshatra: { en: "Star (nakshatra)", te: "నక్షత్రం" },
  gotra: { en: "Your gotra", te: "మీ గోత్రం" },
  name: { en: "Your name", te: "మీ పేరు" },
};

export function SankalpamText({
  text,
  slots,
  lang,
}: {
  text: string;
  slots: Partial<Record<Slot, string>>;
  lang: Lang;
}) {
  const [copied, setCopied] = useState<"" | "ok" | "failed">("");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied("ok");
    } catch {
      setCopied("failed"); // clipboard blocked: say so; the text is still selectable (audit item 32)
    }
    setTimeout(() => setCopied(""), 2500);
  };

  return (
    <figure className="sankalpam">
      <blockquote lang={lang === "te" ? "te" : "sa-Latn"} className={`verse verse-${lang}`}>
        {segmentSankalpam(text, slots).map((s, i) =>
          s.slot ? (
            <mark key={i} title={SLOT_LABELS[s.slot][lang]}>
              {s.text}
            </mark>
          ) : (
            <span key={i}>{s.text}</span>
          ),
        )}
      </blockquote>
      <figcaption lang={lang === "te" ? "te" : undefined}>
        <span className="legend">
          {lang === "te" ? (
            <>
              <mark>గుర్తించిన</mark> పదాలు పంచాంగం లేదా మీ వివరాలతో మారుతాయి.
            </>
          ) : (
            <>
              <mark>Highlighted</mark> words change with the Panchangam or your profile.
            </>
          )}
        </span>
        <button type="button" className="secondary copy-btn" onClick={copy} aria-live="polite">
          {copied === "ok"
            ? tx(lang, "కాపీ అయింది", "Copied")
            : copied === "failed"
              ? tx(lang, "కాపీ కాలేదు, పాఠం ఎంచుకుని కాపీ చేయండి", "Couldn't copy. Select the text instead.")
              : tx(lang, "కాపీ చేయి", "Copy text")}
        </button>
      </figcaption>
    </figure>
  );
}
