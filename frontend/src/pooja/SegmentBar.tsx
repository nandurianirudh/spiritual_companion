import type { Lang } from "../api/client";
import { t } from "../ui/i18n";

/**
 * Two-colour progress bar (user-approved): saffron segments for preparation,
 * a gap, then maroon segments for the main part. Ring = current, solid = done,
 * pale = upcoming. Tap a segment to jump. The main part can be split into
 * several labelled groups (Sandhyavandanam: Gayatri | Upasthanam), each after
 * its own gap.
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
  const seg = (i: number, group: "prep" | "main") => (
    <li key={i} className={`seg ${group} ${i < index ? "done" : i === index ? "current" : ""}`}>
      <button type="button" onClick={() => onJump(i)} aria-label={titles[i]} aria-current={i === index ? "step" : undefined} />
    </li>
  );
  const parts = groups ?? [{ count: main, label: mainLabel ?? t(lang, "upacharas") }];
  const prepDone = Math.min(index, prep);
  let start = prep;
  const mains = parts.map((g) => {
    const from = start;
    start += g.count;
    return { ...g, from, at: Math.max(0, Math.min(index - from + 1, g.count)) };
  });
  return (
    <div className="segbar">
      <ol className="segs" aria-label={`${index + 1} / ${prep + main}`}>
        {Array.from({ length: prep }, (_, i) => seg(i, "prep"))}
        {mains.map((g) => [
          <li key={`gap${g.from}`} className="seg-gap" aria-hidden="true" />,
          ...Array.from({ length: g.count }, (_, i) => seg(g.from + i, "main")),
        ])}
      </ol>
      <div className="seg-labels">
        <span className="prep">
          {t(lang, "prep")} {prepDone >= prep ? "✓" : `${Math.min(index + 1, prep)}/${prep}`}
        </span>
        {mains.map((g) => (
          <span key={g.from} className="main">
            {g.label} {g.at}/{g.count}
          </span>
        ))}
      </div>
    </div>
  );
}
