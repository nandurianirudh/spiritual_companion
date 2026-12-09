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
  const parts = groups ?? [{ count: main, label: mainLabel ?? t(lang, "upacharas") }];
  const prepDone = Math.min(index, prep);
  let start = prep;
  const mains = parts.map((g) => {
    const from = start;
    start += g.count;
    return { ...g, from, at: Math.max(0, Math.min(index - from + 1, g.count)) };
  });
  const state = (i: number) => (i < index ? "done" : i === index ? "current" : "");
  const seg = (i: number, group: "prep" | "main") => <li key={i} className={`seg ${group} ${state(i)}`} />;
  const tl = lang === "te" ? "te" : undefined;
  const sections = [{ label: t(lang, "prep"), from: 0, count: prep }, ...mains];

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

function StepList({
  sections,
  titles,
  index,
  lang,
  onPick,
}: {
  sections: { label: string; from: number; count: number }[];
  titles: string[];
  index: number;
  lang: Lang;
  onPick: (i: number) => void;
}) {
  const cur = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    cur.current?.scrollIntoView({ block: "center" });
  }, []);
  const tl = lang === "te" ? "te" : undefined;
  return (
    <>
      <h2 className="sheet-title" lang={tl}>
        {t(lang, "stepList")}
      </h2>
      {sections
        .filter((s) => s.count > 0)
        .map((s) => (
          <section key={s.from} className="step-group">
            <p className="step-kind" lang={tl}>
              {s.label}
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
