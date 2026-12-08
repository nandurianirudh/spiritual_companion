import type { Lang } from "../api/client";
import { t } from "../ui/i18n";

/**
 * Two-colour progress bar (user-approved): saffron segments for preparation,
 * a gap, then maroon segments for the upacharas. Ring = current, solid = done,
 * pale = upcoming. Tap a segment to jump.
 */
export function SegmentBar({
  prep,
  main,
  index,
  onJump,
  lang,
  titles,
  mainLabel,
}: {
  prep: number;
  main: number;
  index: number;
  onJump: (i: number) => void;
  lang: Lang;
  titles: string[];
  /** Label for the maroon part; defaults to "Upacharas". */
  mainLabel?: string;
}) {
  const seg = (i: number, group: "prep" | "main") => (
    <li key={i} className={`seg ${group} ${i < index ? "done" : i === index ? "current" : ""}`}>
      <button type="button" onClick={() => onJump(i)} aria-label={titles[i]} aria-current={i === index ? "step" : undefined} />
    </li>
  );
  const prepDone = Math.min(index, prep);
  const mainAt = Math.max(0, Math.min(index - prep + 1, main));
  return (
    <div className="segbar">
      <ol className="segs" aria-label={`${index + 1} / ${prep + main}`}>
        {Array.from({ length: prep }, (_, i) => seg(i, "prep"))}
        <li className="seg-gap" aria-hidden="true" />
        {Array.from({ length: main }, (_, i) => seg(prep + i, "main"))}
      </ol>
      <div className="seg-labels">
        <span className="prep">
          {t(lang, "prep")} {prepDone >= prep ? "✓" : `${Math.min(index + 1, prep)}/${prep}`}
        </span>
        <span className="main">
          {mainLabel ?? t(lang, "upacharas")} {mainAt}/{main}
        </span>
      </div>
    </div>
  );
}
