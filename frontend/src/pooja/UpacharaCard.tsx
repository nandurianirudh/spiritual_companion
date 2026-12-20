import { type ReactNode, useState } from "react";
import type { Lang, Length, PatraCount, Upachara, UpacharaItem, Vessel } from "../api/client";
import { moveFor, spoons, waterItems, type Move } from "../patra/patra";
import { PatraDiagram } from "../patra/PatraDiagram";
import { usePatra } from "../patra/PatraSetup";
import type { Seating } from "../profile/profile";
import { countOf, pagesLabel, t, tx } from "../ui/i18n";
import { glue, includedByDefault, runs, selectedTexts, showFormula } from "./flow";
import { RecitationBox, useReadTexts } from "./TextReader";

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

/** "② పాద్యం → ప్రతిగ్రహ · rinse..." for an offering's water. */
function PatraChip({ move, vessels, lang, onPlay }: { move: Move; vessels: Vessel[]; lang: Lang; onPlay: () => void }) {
  const all = move.source === "all";
  const v = vessels.find((x) => x.id === move.source);
  const to = move.target === "lord" ? t(lang, "toLord") : (vessels.find((x) => x.id === "pratigraha")?.name ?? "");
  return (
    <button
      type="button"
      className="patra-chip"
      title={spoons(move.times, lang === "te")}
      onClick={(e) => {
        e.stopPropagation();
        onPlay();
      }} lang={lang === "te" ? "te" : undefined}>
      {all ? (
        tx(lang, "అన్ని పాత్రలు", "every vessel")
      ) : (
        <>
          <span className="patra-num">{v?.num}</span>
          {v?.name} <span className="patra-times">× {move.times}</span>
        </>
      )}{" "}
      → {to}
      {move.rinse && <span className="patra-rinse"> · {t(lang, "rinseIn")}</span>}
    </button>
  );
}

function Offering({
  item,
  formula,
  withFormula,
  lang,
  chip,
  current,
  onSelect,
}: {
  item: UpacharaItem;
  formula: string[];
  withFormula: boolean;
  lang: Lang;
  chip?: ReactNode;
  current?: boolean;
  onSelect?: () => void;
}) {
  const l = lang === "te" ? "te" : "sa-Latn";
  return (
    <div className={`offering ${chip ? "water" : ""} ${current ? "current" : ""}`} onClick={onSelect}>
      {withFormula && (
        <p className={`formula verse-${lang}`} lang={l}>
          {formula.map((f, i) => (
            <span key={i}>
              {glue(f)}
              <br />
            </span>
          ))}
        </p>
      )}
      <p className={`offer-line verse-${lang}`} lang={l}>
        <mark>
          {item.lines.map((x, i) => (
            <span key={i}>
              {glue(x)}
              {i < item.lines.length - 1 && <br />}
            </span>
          ))}
        </mark>
      </p>
      {chip}
    </div>
  );
}

function Recitations({ ids, lang, length, heading, onReading }: { ids: string[]; lang: Lang; length: Length; heading: string; onReading: (r: boolean) => void }) {
  return <RecitationBox texts={useReadTexts(ids, lang, length)} lang={lang} heading={heading} onReading={onReading} />;
}

/**
 * One of the 16 upacharas: the book's offerings in order (formula in muted
 * text, offering line in bold), with recitations as tick-box rows and the
 * ticked texts in a recitation box that expands into the read-along reader. The Short | Long pill changes only this card.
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
  patras,
  seating,
  patraGuide,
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
  patras: PatraCount;
  seating: Seating;
  patraGuide: boolean;
}) {
  const [ticks, setTicks] = useState<Record<number, boolean>>({});
  const hasTexts = up.items.some((i) => i.type === "text" || i.type === "ashtottaram");
  const tl = lang === "te" ? "te" : undefined;
  // The theertham pour is Long only, with the sattumurai.
  const water = patraGuide ? waterItems(up.items).filter((i) => includedByDefault(up.items[i]!, length)) : [];
  const patra = usePatra(patras, lang);
  const [cur, setCur] = useState<number | null>(null);
  const [playKey, setPlayKey] = useState(0);
  const curIndex = cur ?? water[0];
  const play = (i: number) => {
    setCur(i);
    setPlayKey((k) => k + 1);
  };
  const curMove = curIndex === undefined ? null : moveFor(up.items[curIndex]?.patra, patras);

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
      {water.length > 0 && patra && (
        <div className="patra-mini">
          <PatraDiagram vessels={patra.vessels} seating={seating} move={curMove} playKey={playKey} lang={lang} />
          {curIndex !== undefined && (
            <button type="button" className="patra-replay" onClick={() => play(curIndex)}>
              ↻ {t(lang, "replay")}
            </button>
          )}
        </div>
      )}

      {runs(up.items).map((run, ri) => {
        if (run.kind === "theertham") {
          if (!includedByDefault(run.item, length)) return null;
          const move = water.includes(run.index) && patra ? moveFor(run.item.patra, patras) : null;
          return (
            <div
              key={ri}
              className={`offering theertham ${move ? "water" : ""} ${move && run.index === curIndex ? "current" : ""}`}
              onClick={move ? () => play(run.index) : undefined}
            >
              <p className="instruction" lang={tl}>
                <span aria-hidden="true">💧 </span>
                {patras === 2
                  ? tx(lang, "పూజా జలాన్ని ప్రతిగ్రహ పాత్రలో పోయండి. ఇదే తీర్థం: అందరికీ ఇవ్వండి.", "Pour the pooja water into the pratigraha. This is the theertham: give it to everyone.")
                  : tx(
                      lang,
                      "ఒక్కొక్క పాత్రలోని నీటిని ప్రతిగ్రహ పాత్రలో పోయండి. ఇదే తీర్థం: అందరికీ ఇవ్వండి.",
                      "Pour the water of each vessel, one by one, into the pratigraha. This is the theertham: give it to everyone.",
                    )}
              </p>
              {move && patra && <PatraChip move={move} vessels={patra.vessels} lang={lang} onPlay={() => play(run.index)} />}
            </div>
          );
        }
        if (run.kind === "offering") {
          const ordinal = up.items.slice(0, run.index).filter((x) => x.type === "offering" && x.formula).length;
          const withFormula = !!run.item.formula && showFormula(length, up.n, total, ordinal);
          const move = water.includes(run.index) && patra ? moveFor(run.item.patra, patras) : null;
          return (
            <Offering
              key={ri}
              item={run.item}
              formula={formula}
              withFormula={withFormula}
              lang={lang}
              current={!!move && water.length > 1 && run.index === curIndex}
              onSelect={move ? () => play(run.index) : undefined}
              chip={move && patra ? <PatraChip move={move} vessels={patra.vessels} lang={lang} onPlay={() => play(run.index)} /> : undefined}
            />
          );
        }
        const ids = selectedTexts(run.items, length, ticks, ashtottaram);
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
            {ids.length > 0 && <Recitations ids={ids} lang={lang} length={length} heading={up.title} onReading={onReading} />}
          </section>
        );
      })}

      {closing && (
        <div className="offering closing">
          <p className="step-kind">{t(lang, "closing")}</p>
          <p className={`offer-line verse-${lang}`} lang={lang === "te" ? "te" : "sa-Latn"}>
            {closing.map((c, i) => (
              <span key={i}>
                {glue(c)}
                <br />
              </span>
            ))}
          </p>
        </div>
      )}
      <p className="hint" lang={lang === "te" ? "te" : undefined}>{pagesLabel(lang, up.pages)}</p>
    </div>
  );
}
