import { useEffect, useState } from "react";
import type { Lang, PranayamamResponse } from "../api/client";
import { PHASE_LABELS, phaseSeconds, ringTarget, type Phase } from "./breath";

type Phases = NonNullable<PranayamamResponse["steps"]>["phases"];
const R = 54;
const C = 2 * Math.PI * R;

function buzz() {
  try {
    navigator.vibrate?.(40);
  } catch {
    /* not supported */
  }
}

/**
 * Breath ring synced to the text. Tap mode (default) moves on when you tap,
 * so you chant at your own pace; timed mode runs 1:4:2 at the chosen speed.
 */
export function BreathCard({ phases, lang }: { phases: Phases; lang: Lang }) {
  const [at, setAt] = useState(-1); // -1 ready, 0..2 phase, 3 done
  const [timed, setTimed] = useState(false);
  const [unit, setUnit] = useState(4);
  const current = at >= 0 && at < phases.length ? phases[at]! : null;
  const phase = (current?.phase ?? null) as Phase | null;
  const secs = phase ? phaseSeconds(phase, unit) : 0.4;

  const advance = () => {
    setAt((a) => (a >= phases.length ? -1 : a + 1));
    buzz();
  };

  useEffect(() => {
    if (!timed || at < 0 || at >= phases.length) return;
    const t = setTimeout(advance, secs * 1000);
    return () => clearTimeout(t);
  }, [timed, at, secs]); // eslint-disable-line react-hooks/exhaustive-deps

  const nostril = current ? current.open_nostril : undefined;

  return (
    <div className="breath">
      <div className="breath-top" data-noswipe="">
        <svg viewBox="0 0 140 140" className="ring" role="img" aria-label={phase ? PHASE_LABELS[phase].verb : "Ready"}>
          <circle cx="70" cy="70" r={R} className="ring-track" />
          <circle
            cx="70"
            cy="70"
            r={R}
            className="ring-fill"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - ringTarget(phase))}
            style={{ transitionDuration: `${secs}s` }}
            transform="rotate(-90 70 70)"
          />
          <text x="70" y="66" textAnchor="middle" className="ring-verb">
            {phase ? PHASE_LABELS[phase].verb : at >= phases.length ? "Done" : "Ready"}
          </text>
          <text x="70" y="86" textAnchor="middle" className="ring-sub" lang={lang === "te" ? "te" : undefined}>
            {phase ? PHASE_LABELS[phase][lang] : ""}
          </text>
        </svg>
        <Nose open={nostril} />
      </div>

      <ol className="phases">
        {phases.map((p, i) => (
          <li key={p.phase} className={i === at ? "active" : i < at ? "past" : undefined}>
            <p className="phase-name">
              {PHASE_LABELS[p.phase as Phase].en} · <span lang="te">{PHASE_LABELS[p.phase as Phase].te}</span>
            </p>
            <p className="phase-do" lang={lang === "te" ? "te" : undefined}>
              <span className="tag">Do</span> {p.instruction}
            </p>
            <div className="phase-chant">
              <span className="tag chant">Chant</span>
              {p.lines.map((l) => (
                <p key={l} className={`mantra small verse-${lang}`} lang={lang === "te" ? "te" : "sa-Latn"}>
                  {l}
                </p>
              ))}
            </div>
          </li>
        ))}
      </ol>

      <button type="button" className="primary" onClick={advance}>
        {at < 0 ? "Start" : at >= phases.length ? "Repeat" : at === phases.length - 1 ? "Finish" : `Next: ${PHASE_LABELS[phases[at + 1]!.phase as Phase].verb}`}
      </button>

      <div className="timed">
        <label className="switch">
          <input type="checkbox" checked={timed} onChange={(e) => setTimed(e.target.checked)} /> Timed (1:4:2)
        </label>
        {timed && (
          <label className="speed">
            Speed: {unit}s in / {unit * 4}s hold / {unit * 2}s out
            <input type="range" min={2} max={8} step={1} value={unit} onChange={(e) => setUnit(Number(e.target.value))} />
          </label>
        )}
      </div>
    </div>
  );
}

/** Two nostrils from the front (mirror view): saffron = open, crossed = closed. */
function Nose({ open }: { open: "left" | "right" | null | undefined }) {
  if (open === undefined) return <div className="nose" aria-hidden="true" />;
  const state = (side: "left" | "right") => (open === side ? "open" : "closed");
  const label = open ? `Open: ${open} nostril` : "Both nostrils closed";
  return (
    <figure className="nose">
      <svg viewBox="0 0 80 50" role="img" aria-label={label}>
        <path d="M40 4 v22 q-14 10 -22 12 M40 26 q14 10 22 12" className="nose-line" />
        {(["left", "right"] as const).map((s) => {
          const cx = s === "left" ? 28 : 52;
          return (
            <g key={s} className={state(s)}>
              <ellipse cx={cx} cy="40" rx="7" ry="4.5" />
              {state(s) === "closed" && <path d={`M${cx - 7} 34 l14 12`} />}
            </g>
          );
        })}
      </svg>
      <figcaption>{open ? `${open === "left" ? "Left" : "Right"} open` : "Both closed"}</figcaption>
    </figure>
  );
}
