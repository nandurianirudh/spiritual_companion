import { useState } from "react";
import type { Lang, SandhyaLine, SandhyaStep } from "../api/client";
import { AchamanamGuide } from "../guide/AchamanamGuide";
import { PranayamamGuide } from "../guide/PranayamamGuide";
import { glue } from "../pooja/flow";
import { fromHymn } from "../pooja/recite";
import { RecitationBox } from "../pooja/TextReader";
import { PravaraView } from "../steps/PravaraView";
import { t } from "../ui/i18n";
import { JapaCounter } from "../yajnopavita/GayatriCard";
import { JAPA_COUNTS } from "./sandhya";
import { SandhyaDiagram, isDiagram } from "./SandhyaDiagram";

const PLACE: Record<string, { te: string; en: string }> = {
  head: { te: "శిరస్సు", en: "head" },
  nose: { te: "నాసిక", en: "nose" },
  heart: { te: "హృదయము", en: "heart" },
};

const JAPA_KEY = "saarathi.japaCount";
function loadJapaCount(fallback: number): number {
  try {
    const v = Number(localStorage.getItem(JAPA_KEY));
    return JAPA_COUNTS.includes(v) ? v : fallback;
  } catch {
    return fallback;
  }
}

/** Lines of a step: recited lines as verse, stage directions as plain text, with touch / direction tags. */
export function SandhyaLines({ lines, lang }: { lines: SandhyaLine[]; lang: Lang }) {
  if (!lines.length) return null;
  const vl = lang === "te" ? "te" : "sa-Latn";
  const tl = lang === "te" ? "te" : undefined;
  return (
    <div className="sd-lines">
      {lines.map((l, i) =>
        l.kind === "instruction" ? (
          <div key={i} className="sd-lines">
            {isDiagram(l.diagram) && <SandhyaDiagram id={l.diagram} lang={lang} />}
            <p className="instruction" lang={tl}>
              {l.text}
            </p>
          </div>
        ) : (
          <p key={i} className={`sd-mantra verse-${lang}${l.review ? " review" : ""}`}>
            {l.direction_label && (
              <span className="touch sd-dir" lang={tl}>
                {l.direction_label}
              </span>
            )}
            <span lang={vl}>{glue(l.text)}</span>
            {l.body_part && (
              <span className="touch" lang={tl}>
                {PLACE[l.body_part]?.[lang] ?? l.body_part}
              </span>
            )}
            {l.review && (
              <span className="not-in-book" lang={tl}>
                {t(lang, "forReview")}
              </span>
            )}
          </p>
        ),
      )}
    </div>
  );
}

function Mantra({ lines, lang }: { lines: SandhyaLine[]; lang: Lang }) {
  return (
    <p className={`offer-line verse-${lang}`} lang={lang === "te" ? "te" : "sa-Latn"}>
      {lines.map((m, i) => (
        <span key={i}>
          <mark>{glue(m.text)}</mark>
          {i < lines.length - 1 && <br />}
        </span>
      ))}
    </p>
  );
}

/** One Sandhyavandanam step: badges, its lines, its hymn (recitation box), the reused card it points to, then its closing lines. */
export function SandhyaCard({
  step,
  lang,
  late,
  onLate,
  lateNote,
  onReading,
}: {
  step: SandhyaStep;
  lang: Lang;
  /** Arghya card: whether the chaturtha arghya is included, and a toggle for it. */
  late?: boolean;
  onLate?: (late: boolean) => void;
  lateNote?: string;
  /** The hymn's reader is open (the flow hides its buttons). */
  onReading?: (reading: boolean) => void;
}) {
  const tl = lang === "te" ? "te" : undefined;
  const [japa, setJapa] = useState(() => loadJapaCount(step.count));
  const badges = [
    step.posture && t(lang, step.posture === "stand" ? "stand" : "sit"),
    step.facing && t(lang, step.facing === "west" ? "faceWest" : "faceEast"),
  ].filter(Boolean);

  let body = null;
  if (step.ref === "achamanam") body = <AchamanamGuide lang={lang} />;
  else if (step.ref === "pravara") body = <PravaraView lang={lang} />;
  else if (step.ref === "pranayamam")
    body = (
      <>
        <PranayamamGuide lang={lang} breathOnly={step.breath_only} />
        {step.count > 1 && (
          <div className="aside quiet">
            <p className="label" lang={tl}>
              {t(lang, "rounds")} ×{step.count}
            </p>
            <JapaCounter key={step.id} total={step.count} lang={lang} />
          </div>
        )}
      </>
    );
  else if (step.ref === "gayatri")
    body = (
      <>
        <Mantra lines={step.mantra} lang={lang} />
        <div className="pill small sd-counts" role="group" aria-label={t(lang, "count")}>
          {JAPA_COUNTS.map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={japa === n}
              onClick={() => {
                setJapa(n);
                try {
                  localStorage.setItem(JAPA_KEY, String(n));
                } catch {
                  /* storage blocked: keep it for this card only */
                }
              }}
            >
              {n}
            </button>
          ))}
        </div>
        <JapaCounter key={`g${japa}`} total={japa} lang={lang} />
        {step.ashtakshari && (
          <div className="aside">
            <p className="instruction" lang={tl}>
              {step.ashtakshari.note}
            </p>
            <p className={`offer-line verse-${lang}`} lang={lang === "te" ? "te" : "sa-Latn"}>
              <mark>{step.ashtakshari.mantra}</mark>
            </p>
            <JapaCounter key={`a${step.ashtakshari.count}`} total={step.ashtakshari.count} lang={lang} />
          </div>
        )}
      </>
    );
  else if (step.mantra.length)
    body = (
      <>
        <Mantra lines={step.mantra} lang={lang} />
        {step.count > 1 && <JapaCounter key={step.id} total={step.count} lang={lang} />}
      </>
    );

  return (
    <div className="dharana sd-card" lang={tl}>
      <div className="row-between">
        <span className="sd-badges">
          {badges.map((b) => (
            <span key={b as string} className="book-tag">
              {b}
            </span>
          ))}
          {step.conditional === "late" && lateNote && <span className="not-in-book">{lateNote}</span>}
        </span>
        <span className="book-tag">{t(lang, "book")}</span>
      </div>
      {isDiagram(step.diagram) && (
        <SandhyaDiagram id={step.diagram} lang={lang} start={step.lines.find((l) => l.direction)?.direction} />
      )}
      <SandhyaLines lines={step.lines} lang={lang} />
      {step.hymn.length > 0 && (
        <section className="recite">
          <p className="step-kind">
            {t(lang, "recited")} · {t(lang, "upasthanamHymn")}
          </p>
          <RecitationBox texts={[fromHymn(t(lang, "upasthanamHymn"), step.hymn)]} lang={lang} heading={step.title} onReading={onReading} />
        </section>
      )}
      {body}
      <SandhyaLines lines={step.after} lang={lang} />
      {onLate && (
        <label className="sd-late" lang={tl}>
          <input type="checkbox" checked={!!late} onChange={(e) => onLate(e.target.checked)} /> {t(lang, "lateToggle")}
        </label>
      )}
    </div>
  );
}
