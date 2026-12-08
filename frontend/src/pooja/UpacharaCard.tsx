import { useState } from "react";
import type { Lang, Length, Upachara, UpacharaItem } from "../api/client";
import { countOf, t } from "../ui/i18n";
import { includedByDefault, runs, selectedTexts } from "./flow";
import { TextReader } from "./TextReader";

function LengthPill({ lang, length, onChange }: { lang: Lang; length: Length; onChange: (l: Length) => void }) {
  return (
    <div className="pill small" role="group" aria-label={t(lang, "mode")}>
      <button type="button" aria-pressed={length === "short"} onClick={() => onChange("short")}>
        {t(lang, "short")}
      </button>
      <button type="button" aria-pressed={length === "long"} onClick={() => onChange("long")}>
        {t(lang, "long")}
      </button>
    </div>
  );
}

function Offering({ item, formula, lang }: { item: UpacharaItem; formula: string[]; lang: Lang }) {
  const l = lang === "te" ? "te" : "sa-Latn";
  return (
    <div className="offering">
      {item.formula && (
        <p className={`formula verse-${lang}`} lang={l}>
          {formula.map((f, i) => (
            <span key={i}>
              {f}
              <br />
            </span>
          ))}
        </p>
      )}
      <p className={`offer-line verse-${lang}`} lang={l}>
        <mark>
          {item.lines.map((x, i) => (
            <span key={i}>
              {x}
              {i < item.lines.length - 1 && <br />}
            </span>
          ))}
        </mark>
      </p>
    </div>
  );
}

/**
 * One of the 16 upacharas: the book's offerings in order (formula in muted
 * text, offering line in bold), with recitations as tick-box rows and a
 * verse-by-verse reader. The Short | Long pill changes only this card.
 */
export function UpacharaCard({
  up,
  total,
  formula,
  closing,
  lang,
  length,
  onLength,
  ashtottaram,
  ashtottaramTitle,
  onReading,
}: {
  up: Upachara;
  total: number;
  formula: string[];
  closing?: string[];
  lang: Lang;
  length: Length;
  onLength: (l: Length) => void;
  ashtottaram: string;
  ashtottaramTitle: string;
  onReading: (reading: boolean) => void;
}) {
  const [ticks, setTicks] = useState<Record<number, boolean>>({});
  const [reading, setReading] = useState<number | null>(null);
  const hasTexts = up.items.some((i) => i.type !== "offering");
  const tl = lang === "te" ? "te" : undefined;
  const read = (r: number | null) => {
    setReading(r);
    onReading(r !== null);
  };

  return (
    <div className="upachara">
      <div className="result-head">
        <p className="eyebrow">
          {t(lang, "upachara")} {countOf(lang, up.n, total)}
        </p>
        {hasTexts && <LengthPill lang={lang} length={length} onChange={onLength} />}
      </div>
      <p className="instruction" lang={tl}>
        {up.instruction}
      </p>

      {runs(up.items).map((run, ri) => {
        if (run.kind === "offering") return <Offering key={ri} item={run.item} formula={formula} lang={lang} />;
        const ids = selectedTexts(run.items, length, ticks, ashtottaram);
        if (reading === ri) return <TextReader key={ri} ids={ids} lang={lang} length={length} onFinish={() => read(null)} />;
        return (
          <section key={ri} className="recite">
            <p className="step-kind">{t(lang, "recited")}</p>
            <ul className="recite-list">
              {run.items.map(({ item, index }) => {
                const on = ticks[index] ?? includedByDefault(item, length);
                const title = item.type === "ashtottaram" ? `${item.title}: ${ashtottaramTitle}` : item.title;
                return (
                  <li key={index}>
                    <label className={`recite-row ${on ? "on" : ""}`}>
                      <input type="checkbox" checked={on} onChange={(e) => setTicks((x) => ({ ...x, [index]: e.target.checked }))} />
                      <span lang={tl}>{title}</span>
                      {item.long_only && <span className="tag">{t(lang, "longTag")}</span>}
                    </label>
                  </li>
                );
              })}
            </ul>
            <button type="button" className="secondary begin" disabled={ids.length === 0} onClick={() => read(ri)}>
              {t(lang, "beginRecitation")} ›
            </button>
          </section>
        );
      })}

      {closing && (
        <div className="offering closing">
          <p className="step-kind">{t(lang, "closing")}</p>
          <p className={`offer-line verse-${lang}`} lang={lang === "te" ? "te" : "sa-Latn"}>
            {closing.map((c, i) => (
              <span key={i}>
                {c}
                <br />
              </span>
            ))}
          </p>
        </div>
      )}
      <p className="hint">p.{up.pages}</p>
    </div>
  );
}
