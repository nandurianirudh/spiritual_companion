import type { Lang, Vessel } from "../api/client";
import type { Seating } from "../profile/profile";
import { t } from "../ui/i18n";
import { arc, DROP, GEOMETRY, type Move, rinseAt, START } from "./patra";

/**
 * Top-down picture of the pooja vessels (original SVG; layout from Sripathi
 * Stutimala p.23, drawn from the performer's seat).
 * `full` = the setup step (with you, the kalasham and your achamana patra);
 * otherwise the small diagram on an upachara card. With `move`, the source
 * glows, a drop runs along the arrow to the pratigraha (or onto the Lord) once
 * per spoon, then the uddharini is rinsed in శుద్ధోదకం once. Remounting (`playKey`) replays it;
 * prefers-reduced-motion shows the arrows without animation.
 */
export function PatraDiagram({
  vessels,
  seating,
  move,
  playKey = 0,
  full = false,
  lang,
}: {
  vessels: Vessel[];
  seating: Seating;
  move?: Move | null;
  playKey?: number;
  full?: boolean;
  lang: Lang;
}) {
  const g = GEOMETRY[seating];
  const te = lang === "te";
  const r = full ? 19 : 17;
  const height = full ? 410 : 318;
  const byId = new Map(vessels.map((v) => [v.id, v]));
  const pos = (id: string): [number, number] | null => {
    const v = byId.get(id);
    return v ? g.at[v.position] : null;
  };

  let pour: string | null = null;
  let rinse: string | null = null;
  const src = move ? pos(move.source) : null;
  if (move && src) {
    if (move.target === "lord") pour = arc(src, g.lordEdge, r, 2, 0);
    else {
      const to = pos("pratigraha");
      if (to) pour = arc(src, to, r, r + 5);
    }
    const prati = pos("pratigraha");
    const centre = pos("shuddhodakam");
    if (move.rinse && prati && centre) rinse = arc(prati, centre, r + 2, r + 5, 0);
  }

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
      <rect className="pd-plate" x={g.plate.x} y={g.plate.y} width={g.plate.w} height={g.plate.h} rx="20" />
      {vessels.map((v) => {
          const [x, y] = g.at[v.position];
          const hi = move?.source === v.id;
          const prati = v.id === "pratigraha";
          return (
            <g
              key={v.id}
              className={`pd-v ${hi ? "hi src" : ""} ${prati ? "prati" : ""} ${prati && move?.target === "pratigraha" ? "to" : ""} ${rinse && v.id === "shuddhodakam" ? "rinse-to" : ""}`}
            >
              {hi && <circle className="pd-halo" cx={x} cy={y} r={r + 8} />}
              <circle className="pd-cup" cx={x} cy={y} r={prati ? r + 4 : r} />
              {!prati && <circle className="pd-water" cx={x} cy={y} r={r - 7} />}
              <text className="pd-num" x={x} y={y + 4} textAnchor="middle">
                {v.num}
              </text>
              {/* With the Lord on your left the pratigraha is in the far row: name above it, clear of the arrows. */}
              <text className="pd-name" x={x} y={prati && seating === "left" ? y - r - 9 : y + r + (prati ? 17 : 13)} textAnchor="middle">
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
              <path key={i} className="pd-drop" d={pour} pathLength={1} style={{ animationDelay: `${START + i * DROP}s` }} />
            ))}
          {/* One rinse after the offering's last spoon (Stutimala p.28 item 13). */}
          {rinse && (
            <path className="pd-rinse last" d={rinse} pathLength={1} markerEnd="url(#pd-b)" style={{ animationDelay: `${rinseAt(move)}s` }} />
          )}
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
                style={{ animationDelay: `${START + i * DROP}s`, animationDuration: `${DROP}s` }}
              >
                {te ? `ఉద్ధరిణి ${i + 1} / ${move.times}` : `spoon ${i + 1} of ${move.times}`}
              </text>
            ))}
          </g>
        </g>
      )}
      {full ? (
        <g className="pd-you">
          <text className="pd-you-t" x="170" y="318" textAnchor="middle">
            {te ? "మీరు" : "You"} · {seating === "facing" ? t(lang, "facingLord") : t(lang, "lordOnLeft")}
          </text>
          <circle className="pd-person" cx="170" cy="350" r="14" />
          <path className="pd-person" d="M140 410 q30 -40 60 0" />
          <g transform="translate(46 362)">
            <path className="pd-kalasham" d="M-13 0 q-6 -20 13 -24 q19 4 13 24z" />
            <rect className="pd-kalasham" x="-8" y="-31" width="16" height="7" rx="3" />
          </g>
          <text className="pd-small" x="46" y="380" textAnchor="middle">
            {te ? "కలశం" : "kalaśam"}
          </text>
          <circle className="pd-ach" cx="262" cy="360" r="11" />
          <text className="pd-ach-t" x="262" y="364" textAnchor="middle">
            {te ? "ఆ" : "ā"}
          </text>
          <text className="pd-small" x="262" y="386" textAnchor="middle">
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
