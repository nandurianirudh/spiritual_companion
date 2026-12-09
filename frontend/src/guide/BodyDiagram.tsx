import type { Lang } from "../api/client";
import { tx } from "../ui/i18n";

/**
 * Original line drawing of a face and torso, drawn as in a mirror: the
 * practitioner's right side is on the screen's right. The active touch point
 * glows; the rest show as faint dots for orientation.
 */
export type BodyPart = "head" | "eye" | "nostril" | "nose" | "lips" | "ear" | "shoulder" | "heart" | "navel" | "seat";
export type Side = "right" | "left" | null | undefined;

const CX = 100;
const POINTS: Record<BodyPart, { y: number; dx: number }> = {
  head: { y: 22, dx: 0 },
  eye: { y: 64, dx: 15 },
  ear: { y: 74, dx: 41 },
  nose: { y: 80, dx: 0 },
  nostril: { y: 86, dx: 6 },
  lips: { y: 100, dx: 11 },
  shoulder: { y: 152, dx: 60 },
  heart: { y: 178, dx: 0 },
  navel: { y: 224, dx: 0 },
  seat: { y: 254, dx: 0 },
};

export function pointFor(part: BodyPart, side: Side): { x: number; y: number } {
  const p = POINTS[part];
  const sign = side === "left" ? -1 : 1;
  return { x: CX + (p.dx ? sign * p.dx : 0), y: p.y };
}

export function BodyDiagram({ part, side, label, lang = "en" }: { part?: BodyPart | null; side?: Side; label?: string; lang?: Lang }) {
  const active = part ? pointFor(part, side) : null;
  const faint = (Object.keys(POINTS) as BodyPart[]).flatMap((k) =>
    POINTS[k].dx ? [pointFor(k, "right"), pointFor(k, "left")] : [pointFor(k, null)],
  );
  return (
    <figure className="body-diagram">
      <svg viewBox="0 0 200 270" role="img" aria-label={label ?? tx(lang, "శరీర చిత్రం", "Body diagram")}>
        <g className="outline" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* head, ears */}
          <ellipse cx="100" cy="72" rx="36" ry="46" />
          <path d="M64 66 q-9 -2 -9 9 q0 10 9 10" />
          <path d="M136 66 q9 -2 9 9 q0 10 -9 10" />
          {/* brows, eyes, nose, mouth */}
          <path d="M78 56 q7 -4 14 0 M108 56 q7 -4 14 0" />
          <path d="M80 65 q5 -3 10 0 M110 65 q5 -3 10 0" />
          <path d="M94 81 q-3 3 0 5 q6 3 12 0 q3 -2 0 -5" />
          <path d="M89 100 q11 7 22 0" />
          {/* neck, shoulders, torso */}
          <path d="M88 116 v14 q-30 4 -48 22 q-6 8 -7 30 M112 116 v14 q30 4 48 22 q6 8 7 30" />
          <path d="M52 168 q4 40 10 74 M148 168 q-4 40 -10 74" />
          <path d="M84 132 q16 10 32 0" className="soft" />
          {/* seat */}
          <rect x="44" y="246" width="112" height="14" rx="7" className="soft" />
        </g>
        {/* Thenkalai urdhva pundram: white namam with a flat base and a short padam on the
            nose bridge, red srichurnam in the middle. Shape approved by the user from renders. */}
        <path d="M89 32 H95 V56 H105 V32 H111 V61 H102 V67 H98 V61 H89 Z" className="namam" />
        <path d="M100 34 V55" className="srichurnam" />
        {faint.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="2.5" className="dot" />
        ))}
        {active && (
          <g className="hotspot">
            <circle cx={active.x} cy={active.y} r="13" className="pulse" />
            <circle cx={active.x} cy={active.y} r="7" className="core" />
            {side && (
              <text x={active.x + (side === "left" ? -20 : 20)} y={active.y + 5} textAnchor="middle" className="side">
                {side === "left" ? tx(lang, "ఎ", "L") : tx(lang, "కు", "R")}
              </text>
            )}
          </g>
        )}
      </svg>
      <figcaption lang={lang === "te" ? "te" : undefined}>{tx(lang, "అద్దంలో లాగా: మీ కుడి, కుడివైపే.", "Shown as in a mirror: your right is on the right.")}</figcaption>
    </figure>
  );
}
