/**
 * How the thread sits once worn (book p.39-40, Q9/Q10), drawn as in a mirror:
 * the practitioner's left shoulder is on the screen's left. Approved mockup 2026-12-08.
 */
export function WearDiagram({ te }: { te: boolean }) {
  return (
    <svg
      className="wear-art"
      viewBox="0 0 120 150"
      role="img"
      aria-label="Thread over the left shoulder, across the chest, to the right hip"
    >
      <path d="M30 20 Q60 6 90 20 L102 40 L96 140 H24 L18 40 Z" className="wear-body" />
      <path d="M36 22 C 50 60, 72 95, 92 118" className="wear-thread" />
      <circle cx="52" cy="52" r="5" className="wear-knot" />
      <path d="M52 47 l-3 -7 M52 47 l3 -7" className="wear-knot-ends" />
      <circle cx="62" cy="112" r="2.5" className="wear-dot" />
      <text x="6" y="14">
        {te ? "ఎడమ" : "Left"}
      </text>
      <text x="92" y="14">
        {te ? "కుడి" : "Right"}
      </text>
      <text x="64" y="58">
        {te ? "బ్రహ్మముడి" : "knot"}
      </text>
      <text x="40" y="134">
        {te ? "నాభి వరకు" : "to the navel"}
      </text>
    </svg>
  );
}
