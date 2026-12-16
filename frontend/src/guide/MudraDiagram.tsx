import type { Lang } from "../api/client";
import { tx } from "../ui/i18n";

/**
 * Original drawings (user-approved 2026-12-16) of the two mudras the Sripathi
 * Stutimala asks for at naivedyam (p.38): surabhi (dhenu) mudra over the food,
 * and the mriga mudra while offering it. Same style as HandPose: the digits a
 * mudra uses are saffron. Palms face you.
 */
export type MudraId = "surabhi_mudra" | "mriga_mudra";

const MUDRAS: readonly string[] = ["surabhi_mudra", "mriga_mudra"];
export const isMudra = (id: string | null | undefined): id is MudraId => !!id && MUDRAS.includes(id);

/** Stage-direction icons for the book's other cues (chamaram, harati, theertham, door, waking). */
const CUE_ICONS: Record<string, string> = { chamaram: "🪶", harati: "🪔", theertham: "💧", door: "🚪", wake: "👏" };
export const cueIcon = (id: string | null | undefined): string | null => (id ? (CUE_ICONS[id] ?? null) : null);

function Surabhi({ lang }: { lang: Lang }) {
  const xs = [48, 72, 96, 120];
  return (
    <svg viewBox="0 0 170 140" role="img" aria-label="Surabhi mudra">
      <rect x="20" y="10" width="66" height="60" rx="20" className="palm on soft" />
      <rect x="84" y="10" width="66" height="60" rx="20" className="palm" />
      <rect x="6" y="20" width="11" height="32" rx="5.5" className="digit on soft" transform="rotate(-20 12 36)" />
      <rect x="153" y="20" width="11" height="32" rx="5.5" className="digit" transform="rotate(20 158 36)" />
      <text x="53" y="44" textAnchor="middle" className="mudra-hand">
        {tx(lang, "ఎడమ", "left")}
      </text>
      <text x="117" y="44" textAnchor="middle" className="mudra-hand">
        {tx(lang, "కుడి", "right")}
      </text>
      {xs.map((x) => (
        <g key={x}>
          <path d={`M${x - 9},66 L${x},124`} className="mudra-finger on" />
          <path d={`M${x + 9},66 L${x},124`} className="mudra-finger" />
          <circle cx={x} cy="127" r="4" className="mudra-tip" />
        </g>
      ))}
    </svg>
  );
}

function Mriga() {
  return (
    <svg viewBox="0 0 110 130" role="img" aria-label="Mriga mudra">
      <rect x="34" y="58" width="60" height="58" rx="18" className="palm" />
      <rect x="32" y="12" width="12" height="48" rx="6" className="digit" />
      <rect x="74" y="24" width="12" height="36" rx="6" className="digit" />
      <rect x="46" y="40" width="12" height="22" rx="6" className="digit on" />
      <rect x="60" y="42" width="12" height="20" rx="6" className="digit on" />
      <rect x="30" y="44" width="12" height="40" rx="6" className="digit on" transform="rotate(48 36 80)" />
      <circle cx="58" cy="44" r="3.2" className="mudra-tip" />
    </svg>
  );
}

const CAPTIONS: Record<MudraId, { te: string; en: string }> = {
  surabhi_mudra: {
    te: "సురభి (ధేను) ముద్ర: రెండు చేతుల వ్రేళ్ళను కలిపి క్రిందికి: చిటికెన వ్రేలు మరో చేతి ఉంగరపు వ్రేలికి, మధ్య వ్రేలు మరో చేతి చూపుడు వ్రేలికి. ఆవు పొదుగులా.",
    en: "Surabhi (dhenu) mudra: interlock the fingers pointing down, each little finger on the other hand's ring finger, each middle finger on the other's index, like a cow's udder.",
  },
  mriga_mudra: {
    te: "మృగ ముద్ర: కుడి చేతి బ్రొటన, మధ్య, ఉంగరపు వ్రేళ్ళ కొనలు కలిపి; చూపుడు, చిటికెన వ్రేళ్ళు పైకి.",
    en: "Mriga mudra: join the tips of the right thumb, middle and ring fingers; index and little fingers up.",
  },
};

export function MudraDiagram({ id, lang }: { id: MudraId; lang: Lang }) {
  return (
    <figure className="hand-pose mudra">
      {id === "surabhi_mudra" ? <Surabhi lang={lang} /> : <Mriga />}
      <figcaption lang={lang === "te" ? "te" : undefined}>{CAPTIONS[id][lang]}</figcaption>
    </figure>
  );
}
