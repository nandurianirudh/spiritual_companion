import type { Lang } from "../api/client";

/**
 * Sandhyavandanam picture guides (user-approved v2 first draft, 2026-12-09): a front bust with
 * skin tone and five-finger hands, labelled. Built as static SVG markup from trusted constants
 * (no user input reaches it), so it is injected as a string.
 */
export type DiagramId = "sprinkle" | "palm" | "arghya" | "compass" | "sun_mudra" | "avahana";
type Dir = "east" | "south" | "west" | "north";

const SK = "#f1c9a5", SKD = "#b9825a", INK = "#5a2a1d", CL = "#fff3df", WAT = "#3b8fd1", SAF = "#e8962e";

const L = {
  head: { te: "తల", en: "head" },
  rightHand: { te: "కుడి చేయి", en: "right hand" },
  leftHand: { te: "ఎడమ చేయి", en: "left hand" },
  thumb: { te: "బొటనవ్రేలితో నీరు", en: "thumb flicks water" },
  floor: { te: "తలపై మాత్రమే, నేలపై కాదు", en: "only on the head, none on the floor" },
  palm: { te: "కుడి అరచేయి", en: "right palm, cupped" },
  water: { te: "నీరు", en: "water" },
  lips: { te: "పెదవులు: త్రాగండి", en: "lips: sip" },
  sun: { te: "సూర్యుడు", en: "sun" },
  cupped: { te: "దోసిలి పైకి", en: "cupped hands, raised" },
  heels: { te: "మడమలు పైకి", en: "heels raised" },
  gap: { te: "సందులో సూర్యుడు", en: "gap: sun" },
  openPalms: { te: "తెరచిన అరచేతులు", en: "open palms" },
  heart: { te: "హృదయం వైపు", en: "toward the heart" },
  up: { te: "5 పైకి", en: "5 up" },
  down: { te: "6 క్రిందికి", en: "6 down" },
  skyEarth: { te: "7 ఆకాశం · 8 భూమి", en: "7 sky · 8 earth" },
} satisfies Record<string, { te: string; en: string }>;
const DIR: Record<Dir, { te: string; en: string }> = {
  east: { te: "తూ", en: "E" },
  south: { te: "ద", en: "S" },
  west: { te: "ప", en: "W" },
  north: { te: "ఉ", en: "N" },
};
const CLOCKWISE: Dir[] = ["east", "south", "west", "north"];

/** The app's Thenkalai namam (same shape as BodyDiagram), scaled onto a head centred at cx, cy. */
function namam(cx: number, cy: number, s = 0.8) {
  return `<g transform="translate(${cx - 100 * s} ${cy - 30 - 32 * s}) scale(${s})">
<path d="M89 32 H95 V56 H105 V32 H111 V61 H102 V67 H98 V61 H89 Z" fill="#fff" stroke="#8a6a58" stroke-width="1" stroke-linejoin="round"/>
<path d="M100 34 V55" stroke="#d2412a" stroke-width="3.5" stroke-linecap="round"/></g>`;
}

function bust(cx: number, cy: number, eyesUp = false) {
  const ey = cy + (eyesUp ? -2 : 2);
  return `
<path d="M${cx - 70} ${cy + 170} q0 -80 70 -95 q70 15 70 95 z" fill="${CL}" stroke="${INK}" stroke-width="2.5"/>
<rect x="${cx - 11}" y="${cy + 30}" width="22" height="26" fill="${SK}" stroke="${SKD}" stroke-width="2"/>
<ellipse cx="${cx - 37}" cy="${cy}" rx="7" ry="11" fill="${SK}" stroke="${SKD}" stroke-width="2"/>
<ellipse cx="${cx + 37}" cy="${cy}" rx="7" ry="11" fill="${SK}" stroke="${SKD}" stroke-width="2"/>
<ellipse cx="${cx}" cy="${cy}" rx="36" ry="42" fill="${SK}" stroke="${SKD}" stroke-width="2.5"/>
<path d="M${cx - 36} ${cy - 6} q2 -40 36 -40 q34 0 36 40 q-8 -22 -36 -24 q-28 2 -36 24z" fill="#3a2a22"/>
${namam(cx, cy)}
<circle cx="${cx - 13}" cy="${ey}" r="3" fill="#3a2a22"/><circle cx="${cx + 13}" cy="${ey}" r="3" fill="#3a2a22"/>
<path d="M${cx - 3} ${cy + 8} q3 8 6 0" fill="none" stroke="${SKD}" stroke-width="2"/>
<path d="M${cx - 10} ${cy + 22} q10 6 20 0" fill="none" stroke="#a5523d" stroke-width="2.5"/>`;
}

/** A hand, palm towards the viewer, fingers up; palm centre (x, y), rotation r, scale s, mirror m. */
function hand(x: number, y: number, r = 0, s = 1, m = 1, cup = false) {
  const f = (dx: number, len: number, w = 8) =>
    `<rect x="${dx - w / 2}" y="${-18 - len}" width="${w}" height="${len + 6}" rx="${w / 2}" fill="${SK}" stroke="${SKD}" stroke-width="2"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s * m} ${s})">
${f(-11, 22)}${f(-3.5, 27)}${f(4, 25)}${f(11, 19, 7)}
<rect x="-16" y="-20" width="32" height="34" rx="11" fill="${SK}" stroke="${SKD}" stroke-width="2"/>
<rect x="-30" y="-8" width="22" height="9" rx="4.5" transform="rotate(-35 -16 -2)" fill="${SK}" stroke="${SKD}" stroke-width="2"/>
${cup ? `<path d="M-12 -6 q12 10 24 0" fill="none" stroke="${SKD}" stroke-width="1.5"/>` : ""}
<rect x="-12" y="12" width="24" height="26" fill="${CL}" stroke="${INK}" stroke-width="2"/></g>`;
}

const drops = (pts: [number, number][]) =>
  pts.map(([x, y]) => `<path d="M${x} ${y - 6} q5 7 0 10 q-5 -3 0 -10z" fill="${WAT}"/>`).join("");

function body(id: DiagramId, lang: Lang, start: Dir): string {
  const label = (x: number, y: number, tx: number, ty: number, k: keyof typeof L) =>
    `<line x1="${x}" y1="${y}" x2="${tx}" y2="${ty}" stroke="#b9a58e" stroke-width="1"/><text x="${tx + (tx > x ? 4 : -4)}" y="${ty + 4}" text-anchor="${tx > x ? "start" : "end"}" class="lbl">${L[k][lang]}</text>`;
  switch (id) {
    case "sprinkle":
      return `${bust(150, 120)}${hand(212, 62, -140)}${drops([[170, 70], [158, 58], [148, 72], [136, 62]])}
${label(120, 95, 40, 60, "head")}${label(222, 40, 280, 30, "rightHand")}${label(196, 72, 280, 95, "thumb")}
<line x1="40" y1="250" x2="280" y2="250" stroke="#cdbba3" stroke-dasharray="5 5"/><text x="160" y="245" text-anchor="middle" class="lbl faint">${L.floor[lang]}</text>`;
    case "palm":
      return `${bust(150, 105)}
<g transform="translate(150 182)">
<path d="M-34 -10 q34 30 68 0 l0 10 q-34 26 -68 0z" fill="${SK}" stroke="${SKD}" stroke-width="2"/>
<path d="M-26 -6 q26 18 52 0" fill="#9fd0f2" stroke="${WAT}" stroke-width="1.5"/>
${[-24, -12, 0, 12].map((d) => `<rect x="${d - 5}" y="-22" width="10" height="16" rx="5" fill="${SK}" stroke="${SKD}" stroke-width="2"/>`).join("")}
<rect x="22" y="-14" width="18" height="8" rx="4" fill="${SK}" stroke="${SKD}" stroke-width="2"/></g>
<path d="M150 165 l0 -28" stroke="${SAF}" stroke-width="3" marker-end="url(#sd-ar)"/>
${label(185, 180, 262, 200, "palm")}${label(165, 190, 262, 225, "water")}${label(160, 128, 262, 140, "lips")}`;
    case "arghya":
      return `<circle cx="275" cy="50" r="24" fill="#f6c453" stroke="#c26a12" stroke-width="2"/>
<text x="275" y="92" text-anchor="middle" class="lbl sun">${L.sun[lang]}</text>
<path d="M95 120 q-22 30 -14 90 l26 0 q6 -60 -2 -90z" fill="${CL}" stroke="${INK}" stroke-width="2.5"/>
<path d="M86 210 l-3 34 M100 210 l6 34" stroke="${SKD}" stroke-width="8" stroke-linecap="round"/>
<path d="M78 244 l10 0 M104 244 l12 -4" stroke="${SKD}" stroke-width="5" stroke-linecap="round"/>
<circle cx="98" cy="80" r="26" fill="${SK}" stroke="${SKD}" stroke-width="2.5"/>
<path d="M74 76 q6 -30 30 -24 q14 4 18 18 q-14 -10 -28 -4 q-12 4 -20 10z" fill="#3a2a22"/>
<circle cx="112" cy="80" r="2.5" fill="#3a2a22"/>
<path d="M100 128 q30 -20 48 -48" stroke="${SK}" stroke-width="12" stroke-linecap="round" fill="none"/>
<path d="M100 128 q30 -20 48 -48" stroke="${SKD}" stroke-width="2" fill="none"/>
<path d="M140 74 q14 -10 24 4 q-6 10 -22 6z" fill="${SK}" stroke="${SKD}" stroke-width="2"/>
<path d="M164 72 q40 -40 80 -16" fill="none" stroke="${WAT}" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>
${label(152, 78, 170, 120, "cupped")}${label(110, 244, 170, 236, "heels")}`;
    case "compass": {
      // You are seen from above, facing the first direction (top); the order turns clockwise.
      const i0 = CLOCKWISE.indexOf(start);
      const spots: [number, number][] = [[140, 38], [232, 130], [140, 222], [48, 130]];
      const marks = spots
        .map(([x, y], k) => {
          const d = CLOCKWISE[(i0 + k) % 4] as Dir;
          const first = k === 0;
          return `<circle cx="${x}" cy="${y}" r="19" fill="${first ? "#7a2a1d" : "#fff"}" stroke="#7a2a1d" stroke-width="2"/><text x="${x}" y="${y + 5}" fill="${first ? "#fff" : "#7a2a1d"}">${k + 1} ${DIR[d][lang]}</text>`;
        })
        .join("");
      return `<circle cx="140" cy="130" r="92" fill="#fff7ec" stroke="#e6d9c6" stroke-width="2"/>
<g font-weight="700" font-size="13" text-anchor="middle" class="dir">${marks}</g>
<g transform="translate(140 130)"><ellipse cx="0" cy="8" rx="30" ry="14" fill="${CL}" stroke="${INK}" stroke-width="2"/><circle cx="0" cy="0" r="14" fill="#3a2a22"/><path d="M-6 -18 l6 -10 l6 10z" fill="${SAF}"/></g>
<path d="M175 58 a85 85 0 0 1 40 40" fill="none" stroke="${SAF}" stroke-width="3" marker-end="url(#sd-ar)"/>
<g class="lbl"><text x="262" y="210">${L.up[lang]}</text><text x="262" y="226">${L.down[lang]}</text><text x="262" y="242">${L.skyEarth[lang]}</text></g>`;
    }
    case "sun_mudra":
      return `<circle cx="150" cy="40" r="20" fill="#f6c453" stroke="#c26a12" stroke-width="2"/>
${bust(150, 130, true)}${hand(128, 88, 15, 0.9, 1)}${hand(172, 88, -15, 0.9, -1)}
<path d="M150 62 l0 30" stroke="#c26a12" stroke-width="1.5" stroke-dasharray="3 4"/>
${label(110, 70, 40, 52, "leftHand")}${label(190, 70, 270, 52, "rightHand")}${label(150, 78, 270, 100, "gap")}`;
    case "avahana":
      return `${bust(150, 95)}${hand(105, 185, 25, 1, 1, true)}${hand(195, 185, -25, 1, -1, true)}
<path d="M112 160 q38 -16 76 0" fill="none" stroke="${SAF}" stroke-width="2.5" stroke-dasharray="5 4"/>
<path d="M120 200 q20 20 26 4 M180 200 q-20 20 -26 4" fill="none" stroke="${SAF}" stroke-width="3" marker-end="url(#sd-ar)"/>
${label(150, 205, 262, 236, "heart")}${label(90, 170, 30, 150, "openPalms")}`;
  }
}

export function isDiagram(id: string | null | undefined): id is DiagramId {
  return id === "sprinkle" || id === "palm" || id === "arghya" || id === "compass" || id === "sun_mudra" || id === "avahana";
}

/** Markup of one diagram (exported for tests). */
export function diagramMarkup(id: DiagramId, lang: Lang, start: Dir = "east"): string {
  return `<defs><marker id="sd-ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="${SAF}"/></marker></defs>${body(id, lang, start)}`;
}

export function SandhyaDiagram({ id, lang, start }: { id: DiagramId; lang: Lang; start?: string | null }) {
  const s = (CLOCKWISE as string[]).includes(start ?? "") ? (start as Dir) : "east";
  return (
    <figure className="sd-diagram" aria-hidden="true">
      <svg viewBox="-80 0 480 260" dangerouslySetInnerHTML={{ __html: diagramMarkup(id, lang, s) }} />
    </figure>
  );
}
