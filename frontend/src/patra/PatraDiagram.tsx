import type { Lang, PatraCount, Vessel } from "../api/client";
import type { Seating } from "../profile/profile";
import { t } from "../ui/i18n";
import { DROP, GEOMETRY, type Move, spoonLength, START } from "./patra";

/**
 * Top-down picture of the pooja vessels (original SVG, user-approved layout).
 * `full` = the setup step (with you, the kalasham and your achamana patra);
 * otherwise the small diagram on an upachara card. With `move`, the source
 * glows, a drop runs along the arrow to the pratigraha (or onto the Lord), then
 * the uddharini is rinsed in శుద్ధోదకం. Remounting (`playKey`) replays it;
 * prefers-reduced-motion shows the arrows without animation.
 */
export function PatraDiagram({
  vessels,
  count,
  seating,
  move,
  playKey = 0,
  full = false,
  lang,
}: {
  vessels: Vessel[];
  count: PatraCount;
  seating: Seating;
  move?: Move | null;
  playKey?: number;
  full?: boolean;
  lang: Lang;
}) {
  const g = GEOMETRY[seating];
  const te = lang === "te";
  const r = full ? 19 : 16;
  const height = full ? 400 : 296;
  const byId = new Map(vessels.map((v) => [v.id, v]));
  const prati = byId.get("pratigraha");
  const pos = (id: string): [number, number] | null => {
    const v = byId.get(id);
    return v && v.position !== "toward_lord" ? g.at[v.position] : null;
  };

  let pour: string | null = null;
  let rinse: string | null = null;
  const src = move ? pos(move.source) : null;
  if (move && src) {
    const [sx, sy] = src;
    if (seating === "facing") {
      // Curve up the source's own side of the plate, clear of the centre vessel.
      const dir = sx < 170 ? -1 : 1;
      const [tx, ty] = move.target === "lord" ? [170 + dir * 46, g.lord.y + g.lord.h] : [170 + dir * 44, g.prati.cy + 10];
      pour = `M${sx + dir * r} ${sy} Q ${sx + dir * 42} ${(sy + ty) / 2}, ${tx} ${ty}`;
    } else {
      // Lord on the left: near vessels go under the plate, far ones over it.
      const near = sy > 190;
      const [tx, ty] = move.target === "lord" ? [g.lord.x + g.lord.w, g.lord.y + 14] : [g.prati.cx, near ? g.prati.cy + g.prati.ry : g.prati.cy - g.prati.ry];
      pour = `M${sx} ${near ? sy + r : sy - r} Q ${(sx + tx) / 2} ${near ? 300 : 70}, ${tx} ${ty}`;
    }
    const centre = pos("shuddhodakam");
    if (move.rinse && centre) {
      const [fx, fy] = g.rinseFrom;
      const [ex, ey] = seating === "facing" ? [centre[0], centre[1] - r - 6] : [centre[0] - r - 6, centre[1]];
      rinse = `M${fx} ${fy} L ${ex} ${ey}`;
    }
  }

  const cycle = move ? spoonLength(move) : 0;
  const pratiLabel = prati ? `${count === 2 ? `${prati.num} · ` : ""}${prati.name}` : "";
  return (
    <svg className={`pd ${full ? "pd-full" : "pd-mini"}`} viewBox={`0 0 340 ${height}`} role="img" aria-label={t(lang, "patraSetup")}>
      <defs>
        <marker id="pd-a" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0L10 5L0 10z" className="pd-pour-head" />
        </marker>
        <marker id="pd-b" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0L10 5L0 10z" className="pd-rinse-head" />
        </marker>
      </defs>
      <rect className={`pd-lord ${move?.target === "lord" ? "hi" : ""}`} x={g.lord.x} y={g.lord.y} width={g.lord.w} height={g.lord.h} rx="8" />
      <text className="pd-lord-t" x={g.lord.x + g.lord.w / 2} y={g.lord.y + g.lord.h / 2 + (seating === "facing" ? 5 : -4)} textAnchor="middle">
        {te ? "స్వామి" : "Lord"}
      </text>
      {seating === "left" && (
        <text className="pd-lord-s" x={g.lord.x + g.lord.w / 2} y={g.lord.y + g.lord.h / 2 + 14} textAnchor="middle">
          ←
        </text>
      )}
      <ellipse
        className={`pd-prati ${move?.target === "pratigraha" ? "hi" : ""}`}
        cx={g.prati.cx}
        cy={g.prati.cy}
        rx={g.prati.rx}
        ry={g.prati.ry}
      />
      <text
        className="pd-prati-t"
        x={g.prati.cx}
        y={g.prati.cy + 4}
        textAnchor="middle"
        transform={seating === "left" ? `rotate(-90 ${g.prati.cx} ${g.prati.cy})` : undefined}
      >
        {pratiLabel}
      </text>
      <rect className="pd-plate" x={g.plate.x} y={g.plate.y} width={g.plate.w} height={g.plate.h} rx="20" />
      {vessels
        .filter((v) => v.position !== "toward_lord")
        .map((v) => {
          const [x, y] = g.at[v.position as keyof typeof g.at];
          const hi = move?.source === v.id;
          return (
            <g key={v.id} className={`pd-v ${hi ? "hi" : ""} ${move?.source === v.id ? "src" : ""} ${rinse && v.id === "shuddhodakam" ? "rinse-to" : ""}`}>
              {hi && <circle className="pd-halo" cx={x} cy={y} r={r + 8} />}
              <circle className="pd-cup" cx={x} cy={y} r={r} />
              <circle className="pd-water" cx={x} cy={y} r={r - 7} />
              <text className="pd-num" x={x} y={y + 4} textAnchor="middle">
                {v.num}
              </text>
              <text className="pd-name" x={x} y={y + r + 13} textAnchor="middle">
                {v.name}
              </text>
            </g>
          );
        })}
      {move && (pour || rinse) && (
        <g key={playKey} className="pd-anim">
          {pour && <path className="pd-pour" d={pour} pathLength={1} markerEnd="url(#pd-a)" />}
          {pour &&
            Array.from({ length: move.times }, (_, i) => (
              <path key={i} className="pd-drop" d={pour} pathLength={1} style={{ animationDelay: `${START + i * cycle}s` }} />
            ))}
          {/* Rinse after every spoon; the last rinse arrow stays. */}
          {rinse &&
            Array.from({ length: move.times }, (_, i) => (
              <path
                key={i}
                className={`pd-rinse ${i === move.times - 1 ? "last" : ""}`}
                d={rinse}
                pathLength={1}
                markerEnd="url(#pd-b)"
                style={{ animationDelay: `${START + i * cycle + DROP}s` }}
              />
            ))}
          {/* Spoon counter: one label per spoon, each shown while its drop runs; the last stays. */}
          <g className="pd-counter">
            <rect x="6" y="6" width={te ? 104 : 96} height="24" rx="12" />
            {Array.from({ length: move.times }, (_, i) => (
              <text
                key={i}
                className={`pd-count ${i === move.times - 1 ? "last" : ""}`}
                x={te ? 58 : 54}
                y="22"
                textAnchor="middle"
                style={{ animationDelay: `${START + i * cycle}s`, animationDuration: `${cycle}s` }}
              >
                {te ? `ఉద్ధరిణి ${i + 1} / ${move.times}` : `spoon ${i + 1} of ${move.times}`}
              </text>
            ))}
          </g>
        </g>
      )}
      {full ? (
        <g className="pd-you">
          <text className="pd-you-t" x="170" y="308" textAnchor="middle">
            {te ? "మీరు" : "You"} · {seating === "facing" ? t(lang, "facingLord") : t(lang, "lordOnLeft")}
          </text>
          <circle className="pd-person" cx="170" cy="340" r="14" />
          <path className="pd-person" d="M140 400 q30 -40 60 0" />
          <g transform="translate(46 352)">
            <path className="pd-kalasham" d="M-13 0 q-6 -20 13 -24 q19 4 13 24z" />
            <rect className="pd-kalasham" x="-8" y="-31" width="16" height="7" rx="3" />
          </g>
          <text className="pd-small" x="46" y="370" textAnchor="middle">
            {te ? "కలశం" : "kalaśam"}
          </text>
          <circle className="pd-ach" cx="262" cy="350" r="11" />
          <text className="pd-ach-t" x="262" y="354" textAnchor="middle">
            {te ? "ఆ" : "ā"}
          </text>
          <text className="pd-small" x="262" y="376" textAnchor="middle">
            {t(lang, "yourAchamana")}
          </text>
        </g>
      ) : (
        <text className="pd-small" x="170" y={height - 4} textAnchor="middle">
          ▲ {te ? "మీరు" : "You"}
        </text>
      )}
    </svg>
  );
}
