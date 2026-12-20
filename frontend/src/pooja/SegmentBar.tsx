import { useEffect, useRef, useState } from "react";
import type { Lang } from "../api/client";
import { countOf, t } from "../ui/i18n";
import { Sheet } from "../ui/Sheet";

/**
 * Two-colour progress bar (user-approved): saffron segments for the purvangam (opening part),
 * a gap, then maroon segments for the main part. Ring = current, solid = done,
 * pale = upcoming. The main part can be split into labelled groups
 * (Sandhyavandanam: Gayatri | Upasthanam), each after its own gap.
 *
 * The bar only shows progress (user decision 2026-12-09): the whole bar is one
 * tap target that opens the step list, where each row is a big button to jump.
 */
export function SegmentBar({
  prep,
  main,
  index,
  onJump,
  lang,
  titles,
  mainLabel,
  groups,
}: {
  prep: number;
  main: number;
  index: number;
  onJump: (i: number) => void;
  lang: Lang;
  titles: string[];
  /** Label for the maroon part; defaults to "Upacharas". */
  mainLabel?: string;
  /** Optional split of the `main` slots into labelled groups (counts must add up to `main`). */
  groups?: { count: number; label: string }[];
}) {
  const [open, setOpen] = useState(false);
  const prepDone = Math.min(index, prep);
  const mains = mainParts(prep, main, index, lang, mainLabel, groups);
  const state = (i: number) => (i < index ? "done" : i === index ? "current" : "");
  const seg = (i: number, group: "prep" | "main") => <li key={i} className={`seg ${group} ${state(i)}`} />;
  const tl = lang === "te" ? "te" : undefined;
  const sections = barSections(prep, main, index, lang, mainLabel, groups);

  return (
    <div className="segbar">
      <button
        type="button"
        className="segbar-hit"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={`${t(lang, "openSteps")}. ${countOf(lang, index + 1, prep + main)}: ${titles[index] ?? ""}`}
      >
        <ol className="segs" aria-hidden="true">
          {Array.from({ length: prep }, (_, i) => seg(i, "prep"))}
          {mains.map((g) => [
            <li key={`gap${g.from}`} className="seg-gap" />,
            ...Array.from({ length: g.count }, (_, i) => seg(g.from + i, "main")),
          ])}
        </ol>
        <span className="seg-labels" aria-hidden="true">
          <span className="prep" lang={tl}>
            {t(lang, "prep")} {prepDone >= prep ? "✓" : `${Math.min(index + 1, prep)}/${prep}`}
          </span>
          {mains.map((g) => (
            <span key={g.from} className="main" lang={tl}>
              {g.label} {g.at}/{g.count}
            </span>
          ))}
        </span>
      </button>
      {open && (
        <Sheet label={t(lang, "stepList")} onClose={() => setOpen(false)} closeLabel={t(lang, "close")}>
          <StepList
            sections={sections}
            titles={titles}
            index={index}
            lang={lang}
            onPick={(i) => {
              setOpen(false);
              if (i !== index) onJump(i);
            }}
          />
        </Sheet>
      )}
    </div>
  );
}

type Group = { count: number; label: string };

function mainParts(prep: number, main: number, index: number, lang: Lang, mainLabel?: string, groups?: Group[]) {
  const parts = groups ?? [{ count: main, label: mainLabel ?? t(lang, "upacharas") }];
  let start = prep;
  return parts.map((g) => {
    const from = start;
    start += g.count;
    return { ...g, from, at: Math.max(0, Math.min(index - from + 1, g.count)) };
  });
}

/** The purvangam and the main part's groups, as step-list sections (sheet and laptop panel). */
export function barSections(prep: number, main: number, index: number, lang: Lang, mainLabel?: string, groups?: Group[]) {
  return [{ label: t(lang, "prep"), from: 0, count: prep }, ...mainParts(prep, main, index, lang, mainLabel, groups)];
}

/**
 * The steps as a list to jump from: in the sheet the bar opens on phones, and always open in
 * the laptop panel on the left (option A, 2026-12-19). `inPanel` keeps the page from scrolling
 * to the current row and shows each section's count.
 */
export function StepList({
  sections,
  titles,
  index,
  lang,
  onPick,
  inPanel = false,
}: {
  sections: { label: string; from: number; count: number }[];
  titles: string[];
  index: number;
  lang: Lang;
  onPick: (i: number) => void;
  inPanel?: boolean;
}) {
  const cur = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (!inPanel) cur.current?.scrollIntoView({ block: "center" });
  }, [inPanel]);
  const tl = lang === "te" ? "te" : undefined;
  return (
    <>
      {!inPanel && (
        <h2 className="sheet-title" lang={tl}>
          {t(lang, "stepList")}
        </h2>
      )}
      {sections
        .filter((s) => s.count > 0)
        .map((s) => (
          <section key={s.from} className="step-group">
            <p className="step-kind" lang={tl}>
              {s.label}
              {inPanel && ` ${Math.max(0, Math.min(index - s.from + 1, s.count))}/${s.count}`}
            </p>
            <ol className="step-list">
              {Array.from({ length: s.count }, (_, k) => {
                const i = s.from + k;
                return (
                  <li key={i} className={i === index ? "cur" : i < index ? "done" : undefined}>
                    <button
                      type="button"
                      ref={i === index ? cur : undefined}
                      onClick={() => onPick(i)}
                      aria-current={i === index ? "step" : undefined}
                      lang={tl}
                    >
                      <span className="mark" aria-hidden="true">
                        {i < index ? "✓" : i === index ? "●" : ""}
                      </span>
                      <span>
                        {k + 1}. {titles[i]}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
    </>
  );
}
